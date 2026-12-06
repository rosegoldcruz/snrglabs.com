import json
import os
import time
import unittest
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock, patch
from uuid import uuid4

import httpx
import jwt
import psycopg
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient

from aeon_core.api import create_app
from aeon_core.auth import member_key
from aeon_core.contracts import Registry
from aeon_core.models import Model, ModelGateway, Usage
from aeon_core.store import Store, StoreError, ledger_entry
from aeon_core.worker import execute

ISSUER = "https://example.invalid/aeon-test"
SUBJECT = "foundation-test-member"
MODULE = "reference.v1"
PROVIDER = {
    "provider": "fixture",
    "model": "fixture-routine",
    "endpoint": "https://example.invalid/chat/completions",
    "input_nanos_per_token": 200,
    "cached_input_nanos_per_token": 30,
    "output_nanos_per_token": 1000,
}


class FoundationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.admin_dsn = os.environ["AEON_TEST_ADMIN_DSN"]
        cls.runtime_dsn = os.environ["AEON_TEST_DSN"]
        cls.signer = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        use_files = TemporaryDirectory()
        cls.addClassCleanup(use_files.cleanup)
        keys = Path(use_files.name, "jwks.json")
        jwk = jwt.algorithms.RSAAlgorithm.to_jwk(cls.signer.public_key(), as_dict=True)
        keys.write_text(
            json.dumps(
                {
                    "keys": [
                        {**jwk, "kid": "foundation-test", "use": "sig", "alg": "RS256"}
                    ]
                }
            )
        )
        models = Path(use_files.name, "models.json")
        models.write_text(json.dumps({"routine": PROVIDER, "advanced": PROVIDER}))
        env = patch.dict(
            os.environ,
            {
                "AEON_AUTH_ISSUER": ISSUER,
                "AEON_AUTH_AUDIENCE": "aeon-core-test",
                "AEON_AUTH_JWKS_FILE": str(keys),
                "AEON_AUTH_JWKS_URL": "",
                "AEON_MODULES": '["aeon_reference.module"]',
                "AEON_MODELS_FILE": str(models),
                "AEON_DATABASE_URL": cls.runtime_dsn,
            },
        )
        env.start()
        cls.addClassCleanup(env.stop)
        cls.app = create_app()
        cls.registry = Registry(["aeon_reference.module"])

    def token(self, **overrides):
        now = int(time.time())
        claims = {
            "iss": ISSUER,
            "aud": "aeon-core-test",
            "sub": SUBJECT,
            "iat": now - 1,
            "exp": now + 300,
            **overrides,
        }
        return jwt.encode(
            claims, self.signer, algorithm="RS256", headers={"kid": "foundation-test"}
        )

    def setUp(self):
        self.tenant, self.foreign = uuid4(), uuid4()
        self.store = Store(self.runtime_dsn)
        self.client = TestClient(self.app)
        self.addCleanup(self.client.close)
        self.prefix = f"/v1/tenants/{self.tenant}"
        self.header = {
            "Authorization": f"Bearer {self.token()}",
            "Idempotency-Key": "test-submit",
        }
        self.request = {
            "module": MODULE,
            "operation": "note",
            "input": {"brief": "Keep the API private."},
        }
        with psycopg.connect(self.admin_dsn) as db:
            for tenant, sub in [(self.tenant, SUBJECT), (self.foreign, "foreign-user")]:
                db.execute(
                    "INSERT INTO tenants (id, name) VALUES (%s, 'fixture')", (tenant,)
                )
                db.execute(
                    "INSERT INTO memberships VALUES (%s,%s,'admin')",
                    (tenant, member_key(ISSUER, sub)),
                )
                db.execute(
                    "INSERT INTO module_permissions VALUES (%s,%s,1,false)",
                    (tenant, MODULE),
                )
                ledger_entry(db, tenant, None, "grant", "fixture", 2, 0)

    def submit(self):
        return self.client.post(
            self.prefix + "/jobs", headers=self.header, json=self.request
        )

    def job_detail(self, job):
        response = self.client.get(self.prefix + f"/jobs/{job}", headers=self.header)
        self.assertEqual(response.status_code, 200)
        return response.json()

    def balance(self):
        return self.client.get(self.prefix + "/credits", headers=self.header).json()

    def ledger(self, job):
        with psycopg.connect(self.admin_dsn) as db:
            return db.execute(
                "SELECT kind, available_delta, held_delta FROM credit_ledger WHERE job_id=%s ORDER BY id",
                (job,),
            ).fetchall()

    def run_with_provider(self, provider):
        job = self.store.claim()
        self.assertIsNotNone(job)
        with httpx.Client(transport=httpx.MockTransport(provider)) as client:
            execute(self.store, self.registry, ModelGateway(client), job)
        return job

    def finish_with(self, arguments):
        response = {
            "id": "fixture-request",
            "usage": {
                "prompt_tokens": 200,
                "completion_tokens": 30,
                "prompt_tokens_details": {"cached_tokens": 100},
            },
            "choices": [
                {
                    "message": {
                        "tool_calls": [
                            {
                                "type": "function",
                                "function": {
                                    "name": "create_note",
                                    "arguments": json.dumps(arguments),
                                },
                            }
                        ]
                    }
                }
            ],
        }

        def provider(request):
            posted = json.loads(request.content)
            self.assertEqual(posted["tools"][0]["function"]["name"], "create_note")
            return httpx.Response(200, json=response)

        return str(self.run_with_provider(provider)["id"])

    def test_success_isolation_stream_resume_and_metering(self):
        first = self.submit()
        self.assertEqual(first.status_code, 202, first.text)
        self.assertEqual(self.submit().json(), first.json())
        job = self.finish_with(
            {
                "title": "Private API",
                "category": "verification",
                "summary": "Keep it private.",
            }
        )
        self.assertEqual(job, first.json()["id"])
        detail = self.client.get(
            self.prefix + f"/jobs/{job}", headers=self.header
        ).json()
        self.assertEqual(
            (detail["status"], detail["usage_status"], detail["credits_consumed"]),
            ("succeeded", "measured", 1),
        )
        self.assertEqual(
            (
                detail["input_tokens"],
                detail["output_tokens"],
                detail["estimate_usd_nanos"],
            ),
            (200, 30, 53000),
        )
        artifact = self.client.get(
            self.prefix + f"/artifacts/{detail['artifact_id']}", headers=self.header
        )
        self.assertEqual(artifact.json()["contents"]["format"], "aeon.note.v1")
        events = self.client.get(
            self.prefix + f"/jobs/{job}/events", headers=self.header
        ).text
        self.assertEqual(
            [line for line in events.splitlines() if line.startswith("event:")],
            [
                "event: queued",
                "event: running",
                "event: provider_started",
                "event: tool_completed",
                "event: succeeded",
            ],
        )
        cursor = [
            line.partition(": ")[2]
            for line in events.splitlines()
            if line.startswith("id:")
        ][-2]
        resumed = self.client.get(
            self.prefix + f"/jobs/{job}/events",
            headers={**self.header, "Last-Event-ID": cursor},
        ).text
        self.assertIn("event: succeeded", resumed)
        self.assertNotIn("event: running", resumed)
        foreign = {"Authorization": f"Bearer {self.token(sub='foreign-user')}"}
        for suffix in (
            f"/jobs/{job}",
            f"/jobs/{job}/events",
            f"/artifacts/{detail['artifact_id']}",
            "/credits",
        ):
            self.assertEqual(
                self.client.get(self.prefix + suffix, headers=foreign).status_code, 404
            )
            self.assertEqual(
                self.client.get(
                    self.prefix + suffix,
                    headers={"Authorization": f"Bearer {self.token(aud='other')}"},
                ).status_code,
                401,
            )
        self.assertEqual(
            self.client.get(
                f"/v1/tenants/{self.foreign}/jobs/{job}", headers=foreign
            ).status_code,
            404,
        )
        self.assertEqual(
            self.client.get(self.prefix + "/credits", headers=self.header).json(),
            {"available_credits": 1, "held_credits": 0},
        )

    def test_concurrent_submission_budget_and_failed_tool(self):
        with ThreadPoolExecutor(max_workers=4) as clients:
            responses = list(clients.map(lambda _: self.submit(), range(4)))
        self.assertTrue(
            all(r.status_code == 202 for r in responses), [r.text for r in responses]
        )
        self.assertEqual(len({r.json()["id"] for r in responses}), 1)
        response = self.client.post(
            self.prefix + "/jobs",
            headers={**self.header, "Idempotency-Key": "new"},
            json=self.request,
        )
        self.assertEqual(response.status_code, 429)
        response = self.client.post(
            self.prefix + "/jobs",
            headers=self.header,
            json={**self.request, "input": {"brief": "different"}},
        )
        self.assertEqual(response.status_code, 409)
        response = self.client.post(
            self.prefix + "/jobs",
            headers=self.header,
            json={**self.request, "tier": "advanced"},
        )
        self.assertEqual(response.status_code, 403)
        job = self.finish_with({"title": "Missing required fields"})
        detail = self.client.get(
            self.prefix + f"/jobs/{job}", headers=self.header
        ).json()
        self.assertEqual(
            (detail["status"], detail["usage_status"], detail["credits_consumed"]),
            ("failed", "measured", 1),
        )
        self.assertEqual(detail["billing_status"], "charged")
        self.assertIsNone(detail["artifact_id"])
        self.assertEqual(
            self.client.get(self.prefix + "/credits", headers=self.header).json(),
            {"available_credits": 1, "held_credits": 0},
        )

    def test_interrupted_call_holds_then_settles_late_usage_once(self):
        job = self.submit().json()["id"]
        claimed = self.store.claim()
        self.assertTrue(
            self.store.begin_provider(claimed, Model.model_validate(PROVIDER))
        )
        self.assertFalse(
            self.store.begin_provider(claimed, Model.model_validate(PROVIDER))
        )

        def must_not_retry(request):
            self.fail("Provider dispatch was repeated")

        with httpx.Client(transport=httpx.MockTransport(must_not_retry)) as client:
            execute(self.store, self.registry, ModelGateway(client), claimed)
        self.assertEqual(self.job_detail(job)["status"], "running")
        with psycopg.connect(self.admin_dsn) as db:
            db.execute(
                "UPDATE jobs SET lease_until=now()-interval '1 minute' WHERE id=%s",
                (job,),
            )
        self.store.expire()
        self.store.expire()
        detail = self.client.get(
            self.prefix + f"/jobs/{job}", headers=self.header
        ).json()
        self.assertEqual(
            (detail["failure_code"], detail["usage_status"], detail["billing_status"]),
            ("worker_interrupted", "unknown", "review"),
        )
        self.assertEqual(self.balance(), {"available_credits": 1, "held_credits": 1})
        self.assertEqual(self.submit().json()["id"], job)
        self.assertIsNone(self.store.claim())
        events = self.client.get(
            self.prefix + f"/jobs/{job}/events", headers=self.header
        ).text
        cursor = [
            line.partition(": ")[2]
            for line in events.splitlines()
            if line.startswith("id: ")
        ][-1]
        measured = Usage(50, 10, 0, 20000, 100, "late-provider-response")
        with ThreadPoolExecutor(max_workers=4) as workers:
            results = list(
                workers.map(
                    lambda _: self.store.save_usage(claimed, measured, "unknown"),
                    range(4),
                )
            )
        self.assertEqual(results, [False] * 4)
        self.store.finish(claimed, failure="worker_interrupted", expired=True)
        detail = self.job_detail(job)
        self.assertEqual(
            (detail["status"], detail["billing_status"], detail["credits_consumed"]),
            ("failed", "charged", 1),
        )
        self.assertEqual(self.balance(), {"available_credits": 1, "held_credits": 0})
        self.assertEqual(self.ledger(job), [("reserve", -1, 1), ("consume", 0, -1)])
        replay = self.client.get(
            self.prefix + f"/jobs/{job}/events",
            headers={**self.header, "Last-Event-ID": cursor},
        ).text
        self.assertEqual(replay.count("event: billing_reconciled"), 1)

    def test_interrupted_before_dispatch_releases_credits(self):
        claimed = self.submit().json()["id"]
        self.assertEqual(str(self.store.claim()["id"]), claimed)
        with psycopg.connect(self.admin_dsn) as db:
            db.execute("UPDATE jobs SET lease_until=now() WHERE id=%s", (claimed,))
        self.store.expire()
        detail = self.job_detail(claimed)
        self.assertEqual(
            (detail["failure_code"], detail["usage_status"], detail["billing_status"]),
            ("worker_interrupted", None, "released"),
        )
        self.assertEqual(self.ledger(claimed), [("reserve", -1, 1), ("release", 1, -1)])

    def test_provider_error_with_reported_usage_is_billable(self):
        job_id = self.submit().json()["id"]
        executed = self.run_with_provider(
            lambda _: httpx.Response(
                503,
                headers={"x-request-id": "fixture-error"},
                json={
                    "error": {"code": "fixture_failed_after_processing"},
                    "usage": {"prompt_tokens": 50, "completion_tokens": 10},
                },
            ),
        )
        self.assertEqual(str(executed["id"]), job_id)
        job = self.job_detail(job_id)
        self.assertEqual(
            (
                job["failure_code"],
                job["usage_status"],
                job["billing_status"],
                job["estimate_usd_nanos"],
            ),
            ("provider_http_503", "measured", "charged", 20_000),
        )
        self.assertEqual(self.ledger(job_id), [("reserve", -1, 1), ("consume", 0, -1)])
        with psycopg.connect(self.admin_dsn) as db:
            self.assertEqual(
                db.execute(
                    "SELECT request_id FROM usage_receipts WHERE job_id=%s", (job_id,)
                ).fetchone(),
                ("fixture-error",),
            )

    def test_worker_does_not_run_tool_after_its_claim_expires(self):
        job_id = self.submit().json()["id"]
        operation = self.registry.operations[(MODULE, "note")]
        tool_handler = Mock()
        instrumented = replace(
            operation, tools=(replace(operation.tools[0], execute=tool_handler),)
        )

        def slow_response(_request):
            with psycopg.connect(self.admin_dsn) as db:
                db.execute("UPDATE jobs SET lease_until=now() WHERE id=%s", (job_id,))
            self.store.expire()
            return httpx.Response(
                200,
                json={
                    "usage": {"prompt_tokens": 80, "completion_tokens": 5},
                    "choices": [
                        {
                            "message": {
                                "tool_calls": [
                                    {
                                        "type": "function",
                                        "function": {
                                            "name": "create_note",
                                            "arguments": json.dumps(
                                                {
                                                    "title": "Late",
                                                    "category": "verification",
                                                    "summary": "Late response.",
                                                }
                                            ),
                                        },
                                    }
                                ]
                            }
                        }
                    ],
                },
            )

        with patch.dict(self.registry.operations, {(MODULE, "note"): instrumented}):
            self.run_with_provider(slow_response)
        tool_handler.assert_not_called()
        job = self.job_detail(job_id)
        self.assertEqual(
            (
                job["failure_code"],
                job["billing_status"],
                job["credits_consumed"],
                job["artifact_id"],
            ),
            ("worker_interrupted", "charged", 1, None),
        )

    def test_explicit_retry_after_rejection_is_a_separate_job(self):
        first = self.submit().json()["id"]
        provider_calls = []

        def rejected(request):
            provider_calls.append(request)
            return httpx.Response(429, text="limited")

        self.run_with_provider(rejected)
        self.assertEqual(self.job_detail(first)["billing_status"], "released")
        self.assertEqual(self.submit().json()["id"], first)
        self.assertIsNone(self.store.claim())
        self.assertEqual(len(provider_calls), 1)
        retry = self.client.post(
            self.prefix + "/jobs",
            headers={**self.header, "Idempotency-Key": "retry"},
            json=self.request,
        )
        self.assertEqual(retry.status_code, 202)
        second = retry.json()["id"]
        self.assertNotEqual(first, second)
        self.run_with_provider(rejected)
        self.assertEqual(len(provider_calls), 2)
        self.assertEqual(self.job_detail(second)["usage_status"], "rejected")
        self.assertEqual(self.balance(), {"available_credits": 2, "held_credits": 0})
        self.assertEqual(self.ledger(first), self.ledger(second))

    def test_operator_reconciles_unknown_cost_with_idempotent_evidence(self):
        first = self.submit().json()["id"]
        self.run_with_provider(lambda _: httpx.Response(504))
        job = self.job_detail(first)
        self.assertEqual(
            (job["usage_status"], job["billing_status"]), ("unknown", "review")
        )
        operator = Store(self.admin_dsn)
        with ThreadPoolExecutor(max_workers=4) as workers:
            states = list(
                workers.map(
                    lambda _: operator.reconcile(first, "export-line-1", 22000),
                    range(4),
                )
            )
        self.assertEqual(states, ["charged"] * 4)
        self.assertEqual(self.ledger(first), [("reserve", -1, 1), ("consume", 0, -1)])
        self.assertEqual(self.job_detail(first)["confirmed_cost_usd_nanos"], 22000)
        self.assertIsNone(self.job_detail(first)["input_tokens"])
        with self.assertRaisesRegex(StoreError, "billing_evidence_conflict"):
            operator.reconcile(first, "export-line-1", 22001)

        retry = self.client.post(
            self.prefix + "/jobs",
            headers={**self.header, "Idempotency-Key": "second"},
            json=self.request,
        )
        second = retry.json()["id"]
        self.run_with_provider(lambda _: httpx.Response(504))
        with self.assertRaisesRegex(StoreError, "billing_evidence_already_used"):
            operator.reconcile(second, "export-line-1", 22000)
        self.assertEqual(operator.reconcile(second, "export-line-2", 0), "released")
        self.assertEqual(operator.reconcile(second, "export-line-2", 0), "released")
        self.assertEqual(self.ledger(second), [("reserve", -1, 1), ("release", 1, -1)])
        self.assertEqual(self.balance(), {"available_credits": 1, "held_credits": 0})

    def test_legacy_released_charge_can_settle_after_funding(self):
        first = self.submit().json()["id"]
        self.run_with_provider(lambda _: httpx.Response(504))
        # Materialize the released state produced by the previous version.
        with psycopg.connect(self.admin_dsn) as db:
            ledger_entry(db, self.tenant, first, "release", first, 1, -1)
            db.execute(
                "UPDATE jobs SET billing_status='released' WHERE id=%s", (first,)
            )
        for key in ("spent-1", "spent-2"):
            response = self.client.post(
                self.prefix + "/jobs",
                headers={**self.header, "Idempotency-Key": key},
                json=self.request,
            )
            self.assertEqual(response.status_code, 202)
            self.finish_with(
                {
                    "title": key,
                    "category": "verification",
                    "summary": "Spent one released credit.",
                }
            )
        operator = Store(self.admin_dsn)
        self.assertEqual(
            operator.reconcile(first, "historical-export", 1000), "awaiting_credits"
        )
        self.assertEqual(self.balance(), {"available_credits": 0, "held_credits": 0})
        with psycopg.connect(self.admin_dsn) as db:
            ledger_entry(db, self.tenant, None, "grant", "historical-funding", 1, 0)
        self.assertEqual(
            operator.reconcile(first, "historical-export", 1000), "charged"
        )
        self.assertEqual(
            operator.reconcile(first, "historical-export", 1000), "charged"
        )
        self.assertEqual(
            self.ledger(first),
            [("reserve", -1, 1), ("release", 1, -1), ("reconcile", -1, 0)],
        )
        self.assertEqual(self.balance(), {"available_credits": 0, "held_credits": 0})


if __name__ == "__main__":
    unittest.main()
