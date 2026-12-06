import argparse
import hashlib
from pathlib import Path
from uuid import UUID

import psycopg
from psycopg import sql

from aeon_core.auth import member_key
from aeon_core.config import required_env
from aeon_core.store import Store, StoreError, ledger_entry


def migrate(db, directory: Path, runtime_role: str) -> None:
    db.execute("SELECT pg_advisory_xact_lock(194602, 1)")
    db.execute(
        "CREATE TABLE IF NOT EXISTS core_migrations (filename text PRIMARY KEY, sha256 text NOT NULL)"
    )
    for path in sorted(directory.glob("[0-9]*.sql")):
        statement = path.read_bytes()
        digest = hashlib.sha256(statement).hexdigest()
        old = db.execute(
            "SELECT sha256 FROM core_migrations WHERE filename = %s", (path.name,)
        ).fetchone()
        if old:
            if old[0] != digest:
                raise ValueError(f"Applied migration changed: {path.name}")
            continue
        db.execute(statement.decode())
        db.execute("INSERT INTO core_migrations VALUES (%s,%s)", (path.name, digest))
        print(f"Applied {path.name}")
    role = sql.Identifier(runtime_role)
    grants = (
        "GRANT USAGE ON SCHEMA public TO {}",
        "GRANT SELECT ON tenants, memberships, module_permissions, jobs, job_events, artifacts, usage_receipts TO {}",
        "GRANT UPDATE (available_credits, held_credits) ON tenants TO {}",
        "GRANT INSERT ON jobs, job_events, artifacts, usage_receipts, credit_ledger TO {}",
        "GRANT UPDATE ON jobs, usage_receipts TO {}",
        "GRANT USAGE ON SEQUENCE job_events_id_seq, credit_ledger_id_seq TO {}",
    )
    for grant in grants:
        db.execute(sql.SQL(grant).format(role))


def onboard(db, args: argparse.Namespace) -> None:
    db.execute(
        "INSERT INTO tenants (id, name) VALUES (%s,%s) ON CONFLICT (id) DO NOTHING",
        (args.tenant, args.name),
    )
    db.execute("SELECT id FROM tenants WHERE id=%s FOR UPDATE", (args.tenant,))
    db.execute(
        """INSERT INTO memberships (tenant_id, subject, role) VALUES (%s,%s,'admin')
           ON CONFLICT (tenant_id, subject) DO NOTHING""",
        (args.tenant, member_key(args.issuer, args.subject)),
    )
    db.execute(
        """INSERT INTO module_permissions (tenant_id, module, max_open_jobs, allow_advanced) VALUES (%s,%s,%s,%s)
           ON CONFLICT (tenant_id, module) DO NOTHING""",
        (args.tenant, args.module, args.max_open, args.advanced),
    )


def grant(db, args: argparse.Namespace) -> None:
    if args.amount <= 0:
        raise ValueError("Grant amount must be positive")
    db.execute("SELECT id FROM tenants WHERE id=%s FOR UPDATE", (args.tenant,))
    old = db.execute(
        "SELECT available_delta FROM credit_ledger WHERE tenant_id=%s AND kind='grant' AND source_ref=%s",
        (args.tenant, args.source),
    ).fetchone()
    if old:
        if old[0] != args.amount:
            raise ValueError("Existing credit grant reference has a different amount")
        return
    ledger_entry(db, args.tenant, None, "grant", args.source, args.amount, 0)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="AEON Core privileged database operations"
    )
    actions = parser.add_subparsers(dest="action", required=True)
    migration = actions.add_parser("migrate")
    migration.add_argument("--runtime-role", required=True)
    migration.add_argument(
        "--directory",
        type=Path,
        default=Path(__file__).resolve().parent.parent / "migrations",
    )
    enrollment = actions.add_parser("enroll")
    enrollment.add_argument("tenant", type=UUID)
    enrollment.add_argument("name")
    enrollment.add_argument("subject")
    enrollment.add_argument("module")
    enrollment.add_argument("--issuer", required=True)
    enrollment.add_argument("--max-open", type=int, default=2)
    enrollment.add_argument("--advanced", action="store_true")
    credits = actions.add_parser("grant")
    credits.add_argument("tenant", type=UUID)
    credits.add_argument("amount", type=int)
    credits.add_argument("source")
    reconciliation = actions.add_parser("reconcile")
    reconciliation.add_argument("job", type=UUID)
    reconciliation.add_argument(
        "--evidence",
        required=True,
        help="Unique provider record reference for this job",
    )
    reconciliation.add_argument(
        "--cost-usd-nanos",
        type=int,
        required=True,
        help="Verified provider charge, or 0 for a confirmed no-charge",
    )
    args = parser.parse_args()
    dsn = required_env("AEON_ADMIN_DATABASE_URL")
    if args.action == "reconcile":
        try:
            print(Store(dsn).reconcile(args.job, args.evidence, args.cost_usd_nanos))
        except StoreError as exc:
            raise SystemExit(exc.code) from None
        return
    with psycopg.connect(dsn, connect_timeout=4) as db:
        if args.action == "migrate":
            migrate(db, args.directory, args.runtime_role)
        elif args.action == "enroll":
            onboard(db, args)
        else:
            grant(db, args)


if __name__ == "__main__":
    main()
