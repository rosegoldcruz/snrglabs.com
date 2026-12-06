# AEON Core foundation

AEON Core is a separately deployable API and worker in the `snrglabs.com` monorepo. The existing Next.js application owns the desktop and mobile interfaces. `modules/reference` is the only module registered for this build. It exercises shared services by turning a short brief into a structured note.

## Source and infrastructure audit

- The requested `rosegoldcruz/snrglabs.com` repository provides the public and app routes and desktop and mobile layouts. The active checkout for the older `rosegoldcruz/snrg-labs` marketing site is a separate repository.
- The installed AEON desktop objective runtime, private conversational client and engineering supervisor have their own stores and deployment boundaries. Core is a separate service with its own PostgreSQL database and runtime role. Its migration targets PostgreSQL 16 on the AEON server.
- The SNRG Keycloak instance publishes an RS256 OIDC issuer and signing keys. A dedicated production audience and customer enrollment are separate from the server-only reference deployment. Core supports remote JWKS for OIDC and a static public JWKS for a private operator issuer.
- Existing provider credentials enabled live checks on Groq, DeepSeek and Gemini. The public repo contains model selection and price metadata. The worker receives provider credentials through systemd credentials.

## Module contract

The [v1 module integration contract](MODULE_CONTRACT_V1.md) defines tool registration, job submission and retry, event consumption, artifact storage and credit settlement.

The transport supports Chat Completions-compatible tool calling with measured token usage. A model catalog entry contains `provider`, `model`, the full `endpoint`, optional `credential_env`, input and output rates, and optional cached-input rate. `deploy/benchmark-models.json` has tested provider configurations. Meta and GLM can be configured through a compatible serving endpoint, as can OpenAI and private inference. Verify model access, tool-call format, returned usage and rates before enabling an additional model. Direct OpenAI, Meta and GLM calls were outside the live benchmark.

## Reconcile failed-job billing

Provider usage can arrive after a failure or interruption. Core keeps uncertain charges in review. A late provider response can settle the hold automatically. If the worker never receives the response, use provider billing evidence to resolve the same job.

Using the operator's database role, identify the failed job and its provider. Match it to a unique provider request or export line using the recorded request ID when available. When Core has no request ID, use the dispatch timestamp and the provider's records to establish a unique match. Keep the job under review when the evidence remains ambiguous.

```sql
SELECT j.id, j.billing_status, e.created_at AS dispatched_at, j.finished_at,
       u.provider, u.model, u.request_id, u.status, u.reconciliation_ref
FROM jobs j JOIN usage_receipts u ON u.job_id = j.id
LEFT JOIN job_events e ON e.job_id = j.id AND e.kind = 'provider_started'
WHERE j.status = 'failed'
  AND (j.billing_status IN ('review', 'awaiting_credits')
       OR (j.billing_status = 'released' AND u.reconciliation_ref IS NULL
           AND (u.status = 'unknown'
                OR (u.status = 'measured' AND u.input_tokens + u.output_tokens > 0))));
```

Set `AEON_ADMIN_DATABASE_URL` to the operator's DSN and run `reconcile` with a unique provider record reference and the verified cost in USD nanodollars. For example, `150000` represents USD $0.00015. Use `0` only when evidence confirms there was no charge.

```sh
python -m aeon_core.admin reconcile JOB_ID --evidence PROVIDER_RECORD_ID --cost-usd-nanos 150000
```

An identical reconciliation can be retried safely. Core rejects conflicting evidence or an evidence reference already assigned to another job from the same provider. For a historical job whose credits were already released, Core posts one late debit when funds are available. If funds are insufficient, it records the verified charge and returns `awaiting_credits`. Retry the same command after the tenant has funds. The original ledger entries and job outcome remain auditable.

The API limits request bodies to 8 KiB. systemd limits process resources. Journal entries record job ID, module, outcome and sanitized failure code. The API's `/healthz` checks database and schema readiness.

## Testing and benchmark

On Ubuntu with Python 3.12, uv and PostgreSQL 16 binaries installed, run from `services/core`:

```sh
uv sync --frozen
uv run --frozen ruff check aeon_core tests ../../modules/reference
PYTHONPATH=.:../../modules/reference uv run --frozen python tests/run_postgres.py
```

The acceptance suite uses a private transient PostgreSQL cluster and covers provider errors with measured charges, failed tools, retry behavior, duplicate settlement, interruption before and after provider dispatch, late usage, historical released credits, tenant isolation and SSE replay. Run the benchmark separately with approved provider credentials in the process environment.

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
7. Preserve the previous release pointer and take a protected `pg_dump -Fc` of `aeon_core` before a schema upgrade. Pause admission and stop the worker while applying a billing migration. For an application rollback, use a release that understands the current billing states. If none is available, keep the worker stopped and retain the database for forward recovery. Restore a migration backup into a separately named database and verify receipts before any database cutover.

The acceptance deployment uses local machine JWTs and loopback access. Customer OIDC enrollment, public ingress, payment integration and retention policy are rollout items. Binary media storage, multi-step user products, and the ten sidebar modules have their own future directives.

## Server acceptance on December 6, 2026

- The Core API and worker ran on the AEON server. Missing credentials, a wrong JWT audience and cross-tenant access were rejected. Identical submissions returned the same job ID and reserved credits once.
- A Groq GPT-OSS 20B routine job and a DeepSeek V4 Pro advanced job each executed `create_note`, persisted an exact reference artifact and consumed one credit. Routine measured 221 input and 118 output tokens. Advanced measured 472 input and 153 output tokens, including 384 cached input tokens. Artifacts and status survived restarts. SSE replay resumed from the last event ID.
- The five Core and reference tests passed on a fresh private PostgreSQL 16 cluster. The existing Next.js interface compiled with the frozen pnpm lockfile and generated 37 static pages. Core deploys separately from that build.

## Stable baseline

The `aeon-core-v1.0.0` tag pins the loopback deployment and the [v1 integration contract](MODULE_CONTRACT_V1.md). The baseline passed 12 automated tests. The billing migration was rehearsed on an isolated restore of the live PostgreSQL database and preserved its three jobs, three artifacts and seven ledger entries. Reapplying it made no additional changes.
