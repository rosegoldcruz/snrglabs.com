"""Run Core and reference acceptance tests in a private, temporary PostgreSQL cluster."""

import os
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import psycopg

from aeon_core.admin import migrate


def main() -> None:
    binaries = Path(os.environ.get("PG_BIN", "/usr/lib/postgresql/16/bin"))
    core = Path(__file__).resolve().parents[1]
    with TemporaryDirectory(dir="/tmp", prefix="aeon-core-test-") as path:
        run = Path(path)
        data = run / "data"
        subprocess.run(
            [
                binaries / "initdb",
                "-D",
                data,
                "-A",
                "trust",
                "-U",
                "owner",
                "--no-locale",
                "--encoding=UTF8",
            ],
            check=True,
            stdout=subprocess.DEVNULL,
        )
        command = [binaries / "pg_ctl", "-D", data]
        subprocess.run(
            [
                *command,
                "-l",
                run / "postgres.log",
                "-o",
                f"-h '' -k {path} -p 55444",
                "-w",
                "start",
            ],
            check=True,
        )
        try:
            admin = f"dbname=postgres user=owner host={path} port=55444"
            runtime = f"dbname=postgres user=core_runtime host={path} port=55444"
            with psycopg.connect(admin) as db:
                db.execute("CREATE ROLE core_runtime LOGIN")
                migrate(db, core / "migrations", "core_runtime")
                migrate(db, core / "migrations", "core_runtime")
            env = {**os.environ, "AEON_TEST_ADMIN_DSN": admin, "AEON_TEST_DSN": runtime}
            subprocess.run(
                [sys.executable, "-m", "unittest", "discover", "-s", "tests", "-v"],
                env=env,
                cwd=core,
                check=True,
            )
            subprocess.run(
                [
                    sys.executable,
                    "-m",
                    "unittest",
                    "discover",
                    "-s",
                    "../../modules/reference/tests",
                    "-v",
                ],
                env=env,
                cwd=core,
                check=True,
            )
        finally:
            subprocess.run([*command, "-m", "fast", "-w", "stop"], check=True)


if __name__ == "__main__":
    main()
