# AEON Core foundation

AEON Core is a separately deployable API and worker in the `snrglabs.com` monorepo. The existing Next.js application owns the desktop and mobile interfaces. `modules/reference` is the only module registered for this build. It exercises shared services by turning a short brief into a structured note.

## Source and infrastructure audit

- The requested `rosegoldcruz/snrglabs.com` repository provides the public and app routes and desktop and mobile layouts. The active checkout for the older `rosegoldcruz/snrg-labs` marketing site is a separate repository.
- The installed AEON desktop objective runtime, private conversational client and engineering supervisor have their own stores and deployment boundaries. Core is a separate service with its own PostgreSQL database and runtime role. Its migration targets PostgreSQL 16 on the AEON server.
- The SNRG Keycloak instance publishes an RS256 OIDC issuer and signing keys. A dedicated production audience and customer enrollment are separate from the server-only reference deployment. Core supports remote JWKS for OIDC and a static public JWKS for a private operator issuer.
- Existing provider credentials enabled live checks on Groq, DeepSeek and Gemini. The public repo contains model selection and price metadata. The worker receives provider credentials through systemd credentials.

## Module contract

Register an installed Python module path in `AEON_MODULES`. Export a `Module` manifest with a name, version and operations. Each operation defines a Pydantic input model, its harness function, an explicit credit price and a local tool allowlist. Each tool defines a JSON Schema and a handler. The reference package shows the manifest, harness and independent unit tests. Import the versioned Core contract from `aeon_core.contracts`.

The harness receives a validated request and the Core execution context. The v1 context can perform one model call per job, validates its selected tool and arguments and returns the tool result to the module. Operations return a bounded JSON artifact. Modules can use their own stores for workflow state and submit subsequent jobs using stable idempotency keys. Core meters each job independently. Installed Python modules are trusted deployment code. Tool actions should be replay-safe and use their own idempotency controls when they write to external systems.

Deploy a module by placing its package on `PYTHONPATH`, adding it to `AEON_MODULES` for the API and worker, then granting its version to the relevant tenants. Keep existing versioned operations installed until queued jobs have drained. The `routine` and `advanced` profiles are configured server-side. A tenant must have an explicit advanced grant. Model choice, provider URL and pricing are snapshotted when a job is accepted. A client supplies a tier and can never set the provider URL or credential.

The transport supports Chat Completions-compatible tool calling with measured token usage. A model catalog entry contains `provider`, `model`, the full `endpoint`, optional `credential_env`, input and output rates, and optional cached-input rate. `deploy/benchmark-models.json` has tested provider configurations. Meta and GLM can be configured through a compatible serving endpoint, as can OpenAI and private inference. Verify model access, tool-call format, returned usage and rates before enabling an additional model. Direct OpenAI, Meta and GLM calls were outside the live benchmark.

## API v1

Send an RS256 bearer token with the configured issuer and audience. Core enrolls a principal by issuer and subject and checks tenant membership on every operation. The reference job and artifact are visible to members of the same tenant. A caller with another tenant's job or artifact identifier receives `404`.

| Method | Path relative to `/v1/tenants/{tenant}` | Behavior |
| --- | --- | --- |
| POST | `/jobs` | Accepts `{module, operation, tier, input}` and requires `Idempotency-Key`. Returns the durable job ID. A matching replay returns the same ID. |
| GET | `/jobs/{id}` | Returns execution status, artifact ID, provider usage and charged credits. |
| GET | `/jobs/{id}/events` | Streams persisted SSE events. Reconnect with `Last-Event-ID` and close when a terminal event arrives. Connections are capped at 60 seconds. |
| GET | `/artifacts/{id}` | Returns the authorized persisted JSON artifact. |
| GET | `/credits` | Returns available and held tenant credits. |

The reference request is `{"module":"reference.v1","operation":"note","tier":"routine","input":{"brief":"Record that the maintenance window passed."}}`.

The API durably reserves a credit when accepting a reference job and enforces each tenant's per-module open-job cap. The PostgreSQL worker claims jobs with `SKIP LOCKED`. Success commits the artifact, charge and terminal events together. A failed job consumes its reservation if provider usage was measured at settlement and releases it otherwise. An expired claim fails with `worker_interrupted`, and an unresolved provider call is marked `unknown`. The worker leaves such calls for operator reconciliation because sending the same request again could bill twice. Pending jobs survive process restarts.

The append-only ledger uses integer credits and a unique source reference for grants and future redemption entries. A trusted future redemption handler can post a credit grant against a unique external transaction ID; this build has no token or payment integration. Provider accounting is separate. USD nanodollar values are estimates derived from measured tokens and configured rates. Provider invoices remain authoritative.

The API limits bodies to 8 KiB and the reference bounds artifacts, messages and generation. systemd limits process resources. Journal entries record job ID, module, outcome and sanitized failure code. The API's `/healthz` checks database readiness. Pending and unknown usage records and failed jobs are available for operations review.

## Testing and benchmark

On Ubuntu with Python 3.12, uv and PostgreSQL 16 binaries installed, run from `services/core`:

```sh
uv sync --frozen
uv run --frozen ruff check aeon_core tests ../../modules/reference
PYTHONPATH=.:../../modules/reference uv run --frozen python tests/run_postgres.py
```

The acceptance suite uses a private transient PostgreSQL cluster and tests signed identity, cross-tenant reads, independent module acceptance, concurrent idempotency, limits, credits, failed tool output, interrupted execution and SSE replay. The benchmark can be run separately with approved provider credentials in the process environment:

```sh
export AEON_MODULES='["aeon_reference.module"]'
PYTHONPATH=.:../../modules/reference uv run --frozen python -m aeon_core.benchmark deploy/benchmark-models.json
```

On December 6, 2026, all four candidates selected the expected tool, produced schema-valid arguments and matched the requested fields on all three reference cases. Calls used synthetic notes.

| Provider and model | Exact matches | Median latency | Mean estimated cost per call |
| --- | ---: | ---: | ---: |
| Groq GPT-OSS 20B | 3/3 | 397 ms | $0.00007881 |
| DeepSeek Flash | 3/3 | 684 ms | $0.00009476 |
| Gemini 3.1 Flash-Lite | 3/3 | 871 ms | $0.00009692 |
| DeepSeek V4 Pro with thinking | 3/3 | 2,284 ms | $0.00039019 |

The server reference uses Groq for routine jobs based on the measured cost and latency and offers DeepSeek V4 Pro as an opt-in advanced profile. This sample supports that reference deployment. New workloads need representative evaluations. DeepSeek benchmark rates are off-peak and the production reference configuration uses peak rates for its advance estimates. [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) · [Groq pricing](https://console.groq.com/docs/models) · [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing)

## Deployment on AEON

1. Use a dedicated database and unprivileged runtime role. The deployed reference uses database `aeon_core` and peer authentication over PostgreSQL's Unix socket. The API and worker have no PostgreSQL admin access.
2. Export the Core and reference directories from a reviewed commit into a root-owned release directory. Install the Python environment from `uv.lock` with `uv export --frozen --no-dev --no-emit-project` and `uv pip sync`. Set `/opt/aeon-core/current` to the staged release. Build future dependency updates in a separate venv before switching the service.
3. Run `python -m aeon_core.admin migrate --runtime-role aeon_core` with `AEON_ADMIN_DATABASE_URL` set to the migration owner's DSN. Migrations are checksum-tracked and applied transactionally. Production uses UTF-8.
4. Create root-owned `/etc/aeon-core/api.env` and `worker.env` with `AEON_DATABASE_URL`, `AEON_MODULES` and `AEON_MODELS_FILE`. Configure `AEON_AUTH_ISSUER`, `AEON_AUTH_AUDIENCE` and one of `AEON_AUTH_JWKS_URL` or `AEON_AUTH_JWKS_FILE` for the API. For OIDC use an audience dedicated to Core access tokens and enroll Keycloak `sub` values under the matching issuer. Add worker `LoadCredential` entries in a unit drop-in, with credential IDs matching `credential_env` in the catalog. Keep the provider keys out of the API environment.
5. Enroll test or approved subjects with `python -m aeon_core.admin enroll TENANT NAME SUBJECT reference.v1 --issuer ISSUER`. Add credits with `python -m aeon_core.admin grant TENANT AMOUNT UNIQUE_SOURCE`. Both commands use the operator's database role. A repeated grant reference applies once.
6. Install the `deploy/aeon-core-*.service` units, reload systemd and enable/start both. The API listens only on `127.0.0.1:18820`. Check authenticated submission, live events, artifact, usage, balance and restart persistence before exposing a route to customers.
7. Preserve the previous release pointer and take a protected `pg_dump -Fc` of `aeon_core` before a schema upgrade. For an application rollback, stop the worker, switch to the previous compatible release and restart both Core units. Keep the database and its ledger. Restore a migration backup into a separately named database and verify receipts before any database cutover.

The acceptance deployment uses local machine JWTs and loopback access. Customer OIDC enrollment, public ingress, payment integration and retention policy are rollout items. Binary media storage, multi-step user products, and the ten sidebar modules have their own future directives.

## Server acceptance on December 6, 2026

- The Core API and worker ran on the AEON server. Missing credentials, a wrong JWT audience and cross-tenant access were rejected. Identical submissions returned the same job ID and reserved credits once.
- A Groq GPT-OSS 20B routine job and a DeepSeek V4 Pro advanced job each executed `create_note`, persisted an exact reference artifact and consumed one credit. Routine measured 221 input and 118 output tokens. Advanced measured 472 input and 153 output tokens, including 384 cached input tokens. Artifacts and status survived restarts. SSE replay resumed from the last event ID.
- The five Core and reference tests passed on a fresh private PostgreSQL 16 cluster. The existing Next.js interface compiled with the frozen pnpm lockfile and generated 37 static pages. Core deploys separately from that build.
