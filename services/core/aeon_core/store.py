import logging
from uuid import UUID, uuid4

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

from aeon_core.contracts import JsonObject
from aeon_core.models import Model, Usage

logger = logging.getLogger(__name__)


class StoreError(Exception):
    def __init__(self, status: int, code: str):
        super().__init__(code)
        self.status = status
        self.code = code


def publish(db, tenant: UUID, job: UUID, kind: str, data: JsonObject) -> None:
    db.execute(
        "INSERT INTO job_events (tenant_id, job_id, kind, data) VALUES (%s, %s, %s, %s)",
        (tenant, job, kind, Jsonb(data)),
    )


def ledger_entry(
    db, tenant: UUID, job: UUID | None, kind: str, ref: str, available: int, held: int
) -> None:
    db.execute(
        """INSERT INTO credit_ledger (tenant_id, job_id, kind, source_ref, available_delta, held_delta)
           VALUES (%s, %s, %s, %s, %s, %s)""",
        (tenant, job, kind, ref, available, held),
    )
    db.execute(
        """UPDATE tenants SET available_credits = available_credits + %s, held_credits = held_credits + %s
           WHERE id = %s""",
        (available, held, tenant),
    )


class Store:
    def __init__(self, dsn: str):
        self.dsn = dsn

    def connect(self):
        return psycopg.connect(self.dsn, row_factory=dict_row, connect_timeout=4)

    def ready(self) -> bool:
        try:
            with self.connect() as db:
                db.execute("SELECT id FROM jobs LIMIT 0")
            return True
        except psycopg.Error:
            return False

    def submit(
        self,
        tenant: UUID,
        subject: str,
        module: str,
        operation: str,
        tier: str,
        key: str,
        payload: JsonObject,
        credits: int,
        model: Model,
    ) -> UUID:
        with self.connect() as db:
            account = db.execute(
                """SELECT tenants.available_credits FROM tenants JOIN memberships m ON m.tenant_id = tenants.id
                   WHERE tenants.id = %s AND m.subject = %s FOR UPDATE OF tenants""",
                (tenant, subject),
            ).fetchone()
            if account is None:
                raise StoreError(404, "tenant_not_found")
            permission = db.execute(
                "SELECT * FROM module_permissions WHERE tenant_id = %s AND module = %s",
                (tenant, module),
            ).fetchone()
            if permission is None or (
                tier == "advanced" and not permission["allow_advanced"]
            ):
                raise StoreError(403, "module_not_permitted")
            existing = db.execute(
                """SELECT id, module, operation, tier, input FROM jobs
                   WHERE tenant_id = %s AND subject = %s AND idempotency_key = %s""",
                (tenant, subject, key),
            ).fetchone()
            if existing:
                if (
                    existing["module"],
                    existing["operation"],
                    existing["tier"],
                    existing["input"],
                ) != (module, operation, tier, payload):
                    raise StoreError(409, "idempotency_key_reused")
                return existing["id"]
            count = db.execute(
                """SELECT count(*) AS open FROM jobs
                   WHERE tenant_id = %s AND module = %s AND status IN ('queued', 'running')""",
                (tenant, module),
            ).fetchone()["open"]
            if count >= permission["max_open_jobs"]:
                raise StoreError(429, "module_limit_reached")
            if account["available_credits"] < credits:
                raise StoreError(402, "insufficient_credits")
            job = uuid4()
            db.execute(
                """INSERT INTO jobs (id, tenant_id, subject, module, operation, tier, idempotency_key, input, model_config, credits)
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                (
                    job,
                    tenant,
                    subject,
                    module,
                    operation,
                    tier,
                    key,
                    Jsonb(payload),
                    Jsonb(model.model_dump()),
                    credits,
                ),
            )
            ledger_entry(db, tenant, job, "reserve", str(job), -credits, credits)
            publish(db, tenant, job, "queued", {})
            return job

    def status(self, tenant: UUID, subject: str, job: UUID) -> JsonObject:
        with self.connect() as db:
            row = db.execute(
                """SELECT j.id, j.status, j.module, j.operation, j.tier, j.failure_code, j.created_at,
                          j.started_at, j.finished_at, a.id AS artifact_id,
                          u.provider, u.model, u.status AS usage_status, u.input_tokens, u.output_tokens,
                          u.cached_tokens, u.estimate_usd_nanos, u.latency_ms,
                          j.charged_credits AS credits_consumed
                   FROM jobs j JOIN memberships m ON (m.tenant_id, m.subject) = (j.tenant_id, %s)
                   LEFT JOIN artifacts a ON (a.tenant_id, a.job_id) = (j.tenant_id, j.id)
                   LEFT JOIN usage_receipts u ON (u.tenant_id, u.job_id) = (j.tenant_id, j.id)
                   WHERE j.tenant_id = %s AND j.id = %s""",
                (subject, tenant, job),
            ).fetchone()
        if row is None:
            raise StoreError(404, "job_not_found")
        return row

    def events(
        self, tenant: UUID, subject: str, job: UUID, after: int
    ) -> tuple[list[JsonObject], bool]:
        with self.connect() as db:
            # Read a consistent snapshot so a terminal status cannot overtake its final event.
            db.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY")
            state = db.execute(
                """SELECT j.status FROM jobs j JOIN memberships m ON (m.tenant_id, m.subject) = (j.tenant_id, %s)
                   WHERE j.tenant_id = %s AND j.id = %s""",
                (subject, tenant, job),
            ).fetchone()
            if state is None:
                raise StoreError(404, "job_not_found")
            rows = db.execute(
                """SELECT id, kind, data, created_at FROM job_events
                   WHERE tenant_id = %s AND job_id = %s AND id > %s ORDER BY id LIMIT 100""",
                (tenant, job, after),
            ).fetchall()
        return rows, len(rows) < 100 and state["status"] in {"succeeded", "failed"}

    def artifact(self, tenant: UUID, subject: str, artifact: UUID) -> JsonObject:
        with self.connect() as db:
            row = db.execute(
                """SELECT a.id, a.job_id, a.media_type, a.contents, a.created_at FROM artifacts a
                   JOIN memberships m ON (m.tenant_id, m.subject) = (a.tenant_id, %s)
                   WHERE a.tenant_id = %s AND a.id = %s""",
                (subject, tenant, artifact),
            ).fetchone()
        if row is None:
            raise StoreError(404, "artifact_not_found")
        return row

    def balance(self, tenant: UUID, subject: str) -> JsonObject:
        with self.connect() as db:
            account = db.execute(
                """SELECT t.available_credits, t.held_credits FROM tenants t
                   JOIN memberships m ON (m.tenant_id, m.subject) = (t.id, %s) WHERE t.id = %s""",
                (subject, tenant),
            ).fetchone()
        if account is None:
            raise StoreError(404, "tenant_not_found")
        return account

    def claim(self) -> JsonObject | None:
        with self.connect() as db:
            job = db.execute(
                """UPDATE jobs SET status = 'running', started_at = now(), lease_until = now() + interval '90 seconds'
                   WHERE id = (SELECT id FROM jobs WHERE status = 'queued'
                   ORDER BY created_at, id FOR UPDATE SKIP LOCKED LIMIT 1)
                   RETURNING *""",
            ).fetchone()
            if job:
                publish(db, job["tenant_id"], job["id"], "running", {})
            return job

    def begin_provider(self, job: JsonObject, model: Model) -> bool:
        with self.connect() as db:
            row = db.execute(
                "SELECT 1 FROM jobs WHERE id = %s AND status = 'running' AND lease_until > now() FOR UPDATE",
                (job["id"],),
            ).fetchone()
            if row is None:
                return False
            db.execute(
                """INSERT INTO usage_receipts (tenant_id, job_id, provider, model, status) VALUES (%s, %s, %s, %s, 'pending')""",
                (job["tenant_id"], job["id"], model.provider, model.model),
            )
            publish(
                db,
                job["tenant_id"],
                job["id"],
                "provider_started",
                {"provider": model.provider, "model": model.model},
            )
            return True

    def save_usage(self, job: JsonObject, usage: Usage | None, status: str) -> None:
        with self.connect() as db:
            if usage:
                db.execute(
                    """UPDATE usage_receipts SET status = 'measured', request_id = %s, input_tokens = %s,
                              output_tokens = %s, cached_tokens = %s, estimate_usd_nanos = %s, latency_ms = %s
                       WHERE job_id = %s AND status IN ('pending','unknown')""",
                    (
                        usage.request_id,
                        usage.input_tokens,
                        usage.output_tokens,
                        usage.cached_tokens,
                        usage.estimate_usd_nanos,
                        usage.latency_ms,
                        job["id"],
                    ),
                )
            else:
                db.execute(
                    "UPDATE usage_receipts SET status = %s WHERE job_id = %s AND status = 'pending'",
                    (status, job["id"]),
                )

    def finish(
        self,
        job: JsonObject,
        *,
        artifact: JsonObject | None = None,
        tool: str | None = None,
        failure: str | None = None,
        expired: bool = False,
    ) -> None:
        with self.connect() as db:
            # All mutations that touch both tenant credits and jobs lock the tenant first.
            db.execute(
                "SELECT id FROM tenants WHERE id = %s FOR UPDATE", (job["tenant_id"],)
            )
            row = db.execute(
                "SELECT *, lease_until <= now() AS is_expired FROM jobs WHERE id = %s AND status = 'running' FOR UPDATE",
                (job["id"],),
            ).fetchone()
            if row is None or bool(row["is_expired"]) != expired:
                return
            tenant, job_id, credits = row["tenant_id"], row["id"], row["credits"]
            state = "succeeded" if failure is None else "failed"
            usage = db.execute(
                "SELECT status FROM usage_receipts WHERE job_id = %s FOR UPDATE",
                (job_id,),
            ).fetchone()
            charge = failure is None or (
                usage is not None and usage["status"] == "measured"
            )
            db.execute(
                """UPDATE jobs SET status = %s, failure_code = %s, charged_credits = %s,
                   finished_at = now(), lease_until = NULL WHERE id = %s""",
                (state, failure, credits if charge else 0, job_id),
            )
            if artifact is not None:
                artifact_id = uuid4()
                db.execute(
                    "INSERT INTO artifacts (id, tenant_id, job_id, media_type, contents) VALUES (%s, %s, %s, 'application/json', %s)",
                    (artifact_id, tenant, job_id, Jsonb(artifact)),
                )
                publish(
                    db,
                    tenant,
                    job_id,
                    "tool_completed",
                    {"tool": tool, "artifact_id": str(artifact_id)},
                )
            if failure is not None:
                db.execute(
                    "UPDATE usage_receipts SET status = 'unknown' WHERE job_id = %s AND status = 'pending'",
                    (job_id,),
                )
            if charge:
                ledger_entry(db, tenant, job_id, "consume", str(job_id), 0, -credits)
            else:
                ledger_entry(
                    db, tenant, job_id, "release", str(job_id), credits, -credits
                )
            publish(db, tenant, job_id, state, {"code": failure} if failure else {})
        logger.info(
            "job=%s module=%s status=%s failure_code=%s",
            job_id,
            row["module"],
            state,
            failure,
        )

    def expire(self) -> None:
        with self.connect() as db:
            rows = db.execute(
                "SELECT id, tenant_id FROM jobs WHERE status = 'running' AND lease_until <= now() ORDER BY lease_until LIMIT 100",
            ).fetchall()
        for row in rows:
            self.finish(row, failure="worker_interrupted", expired=True)
