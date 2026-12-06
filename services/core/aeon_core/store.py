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


def lock_billing(db, tenant: UUID, job: UUID) -> JsonObject | None:
    # Match admission's lock order before touching a job or its usage receipt.
    account = db.execute(
        "SELECT available_credits FROM tenants WHERE id = %s FOR UPDATE",
        (tenant,),
    ).fetchone()
    row = db.execute(
        """SELECT *, lease_until <= clock_timestamp() AS is_expired FROM jobs
           WHERE tenant_id = %s AND id = %s FOR UPDATE""",
        (tenant, job),
    ).fetchone()
    return {**row, **account} if row is not None else None


def billable(usage: JsonObject | None) -> bool | None:
    if usage is None:
        return False
    confirmed = usage["confirmed_cost_usd_nanos"]
    if confirmed is not None:
        return confirmed > 0
    if usage["status"] == "measured":
        return usage["input_tokens"] + usage["output_tokens"] > 0
    return False if usage["status"] == "rejected" else None


def settle_credits(db, job: JsonObject, charge: bool | None) -> tuple[str, int]:
    tenant, job_id, credits = job["tenant_id"], job["id"], job["credits"]
    held = job["billing_status"] in {"reserved", "review"}
    if charge is None:
        return "review", 0
    if not charge:
        if held:
            ledger_entry(db, tenant, job_id, "release", str(job_id), credits, -credits)
        return "released", 0
    if held:
        ledger_entry(db, tenant, job_id, "consume", str(job_id), 0, -credits)
    elif job["available_credits"] < credits:
        return "awaiting_credits", 0
    else:
        ledger_entry(db, tenant, job_id, "reconcile", str(job_id), -credits, 0)
    return "charged", credits


def resolve_failed_billing(db, job: JsonObject, usage: JsonObject) -> str:
    current = job["billing_status"]
    charge = billable(usage)
    if current == "charged" or charge is None:
        return current
    status, credits = settle_credits(db, job, charge)
    if status != current:
        db.execute(
            "UPDATE jobs SET billing_status = %s, charged_credits = %s WHERE id = %s",
            (status, credits, job["id"]),
        )
        publish(
            db,
            job["tenant_id"],
            job["id"],
            "billing_reconciled",
            {
                "billing_status": status,
                "credits_consumed": credits,
            },
        )
    return status


class Store:
    def __init__(self, dsn: str):
        self.dsn = dsn

    def connect(self):
        return psycopg.connect(self.dsn, row_factory=dict_row, connect_timeout=4)

    def ready(self) -> bool:
        try:
            with self.connect() as db:
                db.execute("SELECT billing_status FROM jobs LIMIT 0")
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
                          u.confirmed_cost_usd_nanos, j.billing_status, j.charged_credits AS credits_consumed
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
                "SELECT 1 FROM jobs WHERE id = %s AND status = 'running' AND lease_until > clock_timestamp() FOR UPDATE",
                (job["id"],),
            ).fetchone()
            if row is None:
                return False
            inserted = db.execute(
                """INSERT INTO usage_receipts (tenant_id, job_id, provider, model, status)
                   VALUES (%s, %s, %s, %s, 'pending') ON CONFLICT (job_id) DO NOTHING RETURNING job_id""",
                (job["tenant_id"], job["id"], model.provider, model.model),
            ).fetchone()
            if inserted is None:
                return False
            publish(
                db,
                job["tenant_id"],
                job["id"],
                "provider_started",
                {"provider": model.provider, "model": model.model},
            )
            return True

    def save_usage(
        self,
        job: JsonObject,
        usage: Usage | None,
        status: str,
        request_id: str | None = None,
    ) -> bool:
        with self.connect() as db:
            row = lock_billing(db, job["tenant_id"], job["id"])
            if row is None:
                return False
            if usage:
                receipt = db.execute(
                    """UPDATE usage_receipts SET status = 'measured', request_id = COALESCE(%s, request_id), input_tokens = %s,
                              output_tokens = %s, cached_tokens = %s, estimate_usd_nanos = %s, latency_ms = %s
                       WHERE job_id = %s AND status IN ('pending','unknown') RETURNING *""",
                    (
                        usage.request_id,
                        usage.input_tokens,
                        usage.output_tokens,
                        usage.cached_tokens,
                        usage.estimate_usd_nanos,
                        usage.latency_ms,
                        job["id"],
                    ),
                ).fetchone()
            else:
                receipt = db.execute(
                    """UPDATE usage_receipts SET status = %s, request_id = COALESCE(%s, request_id)
                       WHERE job_id = %s AND status IN ('pending','unknown') RETURNING *""",
                    (status, request_id, job["id"]),
                ).fetchone()
            if receipt is not None and row["status"] == "failed":
                resolve_failed_billing(db, row, receipt)
            return (
                receipt is not None
                and row["status"] == "running"
                and not row["is_expired"]
            )

    def reconcile(self, job: UUID, evidence: str, confirmed_cost: int) -> str:
        if not 0 < len(evidence) <= 200 or any(char.isspace() for char in evidence):
            raise StoreError(422, "invalid_billing_evidence")
        if not 0 <= confirmed_cost <= 2**63 - 1:
            raise StoreError(422, "invalid_confirmed_cost")
        with self.connect() as db:
            target = db.execute(
                "SELECT tenant_id FROM jobs WHERE id = %s", (job,)
            ).fetchone()
            if target is None:
                raise StoreError(404, "job_not_found")
            row = lock_billing(db, target["tenant_id"], job)
            if row["status"] != "failed":
                raise StoreError(409, "job_not_failed")
            usage = db.execute(
                "SELECT * FROM usage_receipts WHERE job_id = %s", (job,)
            ).fetchone()
            if usage is None:
                raise StoreError(409, "provider_not_dispatched")
            if usage["reconciliation_ref"] is not None:
                if (usage["reconciliation_ref"], usage["confirmed_cost_usd_nanos"]) != (
                    evidence,
                    confirmed_cost,
                ):
                    raise StoreError(409, "billing_evidence_conflict")
            else:
                if row["billing_status"] == "charged" and confirmed_cost == 0:
                    raise StoreError(409, "billing_already_charged")
                try:
                    usage = db.execute(
                        """UPDATE usage_receipts SET reconciliation_ref = %s, confirmed_cost_usd_nanos = %s,
                           reconciled_at = now() WHERE job_id = %s RETURNING *""",
                        (evidence, confirmed_cost, job),
                    ).fetchone()
                except psycopg.errors.UniqueViolation as exc:
                    raise StoreError(409, "billing_evidence_already_used") from exc
            return resolve_failed_billing(db, row, usage)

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
            row = lock_billing(db, job["tenant_id"], job["id"])
            if (
                row is None
                or row["status"] != "running"
                or bool(row["is_expired"]) != expired
            ):
                return
            tenant, job_id = row["tenant_id"], row["id"]
            state = "succeeded" if failure is None else "failed"
            usage = db.execute(
                "SELECT * FROM usage_receipts WHERE job_id = %s",
                (job_id,),
            ).fetchone()
            billing, credits = settle_credits(
                db, row, True if failure is None else billable(usage)
            )
            db.execute(
                """UPDATE jobs SET status = %s, failure_code = %s, charged_credits = %s, billing_status = %s,
                   finished_at = now(), lease_until = NULL WHERE id = %s""",
                (state, failure, credits, billing, job_id),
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
            result = {"billing_status": billing, "credits_consumed": credits}
            if failure:
                result["code"] = failure
            publish(db, tenant, job_id, state, result)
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
