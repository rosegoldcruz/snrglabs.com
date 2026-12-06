import json
import os
import time
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from uuid import uuid4

import httpx
import jwt
import psycopg
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient

from aeon_core.api import create_app
from aeon_core.auth import member_key
from aeon_core.contracts import Registry
from aeon_core.models import ModelGateway
from aeon_core.store import Store, ledger_entry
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

        job = self.store.claim()
        self.assertIsNotNone(job)
        with httpx.Client(transport=httpx.MockTransport(provider)) as client:
            execute(self.store, self.registry, ModelGateway(client), job)
        return str(job["id"])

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
            ("failed", "measured", 0),
        )
        self.assertEqual(
            self.client.get(self.prefix + "/credits", headers=self.header).json(),
            {"available_credits": 2, "held_credits": 0},
        )

    def test_expired_claim_becomes_auditable_failure(self):
        job = self.submit().json()["id"]
        claimed = self.store.claim()
        from aeon_core.models import Model

        self.assertTrue(
            self.store.begin_provider(claimed, Model.model_validate(PROVIDER))
        )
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
            (detail["failure_code"], detail["usage_status"]),
            ("worker_interrupted", "unknown"),
        )
        self.assertEqual(
            self.client.get(self.prefix + "/credits", headers=self.header).json(),
            {"available_credits": 2, "held_credits": 0},
        )


if __name__ == "__main__":
    unittest.main()
