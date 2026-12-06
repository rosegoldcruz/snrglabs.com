# AEON Core module contract v1

Core hosts trusted module packages. A module owns its workflow, operation inputs, tools and artifact format. Core owns authentication, tenant authorization, the durable queue, event delivery, artifact persistence and credit settlement.

## Register a module and its tools

1. Put the installed Python package on the API and worker's `PYTHONPATH`. Add its manifest import path to `AEON_MODULES` in both services.
2. Export `MODULE` as an instance of `aeon_core.contracts.Module` with `contract_version=1`. Core treats an omitted contract version as v1 and rejects unsupported versions at startup. The module's independent `name` and `version` form its identifier, such as `reference.v1`.
3. Register each `Operation` with its Pydantic input model, execution function, fixed integer credit price and allowlisted `Tool` definitions. Each tool supplies a name, description, JSON Schema and handler. Core validates the schema on registration and validates arguments before invoking the handler.
4. Grant the versioned module to the tenant. Module grants control the open-job limit and eligibility for the `advanced` model tier. Core snapshots the selected model configuration at submission.

An operation receives validated input and an `Execution` context. It can call `execution.call_tool(messages)` once per job. Core limits a call to eight messages and 8,192 characters of message content. The harness returns a JSON object. Tools that cause external side effects need their own idempotency controls. The [reference module](../../modules/reference/aeon_reference/module.py) implements this contract end to end.

## Submit and inspect jobs

Send an RS256 bearer token for Core's configured issuer and audience. Every route checks tenant membership. Job and artifact IDs do not grant access outside their tenant.

Use these paths under `/v1/tenants/{tenant}`.

| Method | Path | Contract |
| --- | --- | --- |
| POST | `/jobs` | Accepts `module`, `operation`, `input` and optional `tier` (`routine` by default). Requires `Idempotency-Key`. Returns HTTP 202 and `{"id":"<job UUID>"}`. |
| GET | `/jobs/{id}` | Returns execution status, failure code, artifact ID, provider usage, billing status and credits consumed. |
| GET | `/jobs/{id}/events` | Returns authenticated server-sent events. Resume with `Last-Event-ID`. |
| GET | `/artifacts/{id}` | Returns a persisted artifact with its job ID, media type, creation timestamp and JSON contents. |
| GET | `/credits` | Returns the tenant's available and held integer credit balances. |

Reference submission

```json
{
  "module": "reference.v1",
  "operation": "note",
  "tier": "routine",
  "input": {"brief": "Record that the maintenance window passed."}
}
```

Reuse the same key for a submission retry, including after a lost HTTP response. For that tenant and authenticated principal, the same key and normalized input return the original job ID. Changing the operation, module, tier or normalized input with the same key returns `409`. A deliberate new execution uses a new key and reserves its own credits. Core can reject admission for insufficient credits (`402`), a missing permission (`403`) or too many open jobs (`429`).

## Receive events and store artifacts

Event IDs are durable and ordered for a job. Persist the last handled event ID and use it on reconnect. The usual reference sequence is `queued`, `running`, `provider_started`, `tool_completed` and `succeeded`. A failure ends execution with `failed` and a failure code. Streams close after the execution terminal event or after 60 seconds. If billing is still under review, poll job status or reconnect after the terminal cursor to retrieve a later `billing_reconciled` event.

Return the artifact as a JSON object of at most 256 KiB serialized. Core writes it atomically with successful job completion and returns its ID in job status and the `tool_completed` event. The module versions its own artifact format. Failed jobs do not expose a partial artifact.

## Settle credits and handle retries

Core reserves the operation's fixed credit price at admission. Modules read the resulting billing state and leave ledger writes to Core. Provider usage and estimated USD nanodollars are separate from customer credits. An operator can record verified provider cost as `confirmed_cost_usd_nanos` without supplying fabricated token counts.

| `billing_status` | Meaning |
| --- | --- |
| `reserved` | Credits are held while the job is queued or running. |
| `charged` | The fixed credits were consumed. This includes failed executions with nonzero measured provider usage or confirmed provider charges. |
| `released` | The hold was returned after a failure with no evidence of billable usage and no unresolved dispatch. |
| `review` | A dispatched call has an uncertain result. Credits stay held while Core waits for late usage or operator evidence. |
| `awaiting_credits` | A previously released historical job has a verified charge and insufficient available credits for the late debit. |

A worker retries neither a dispatched provider call nor a terminal job. A timeout can hide a billable response. A delayed receipt or an operator reconciliation settles the existing job and does not execute its tool. A deliberate fresh job is a separate execution with its own usage and settlement.

## Versioning

The manifest contract, `/v1` API and named events are the stable v1 integration surface. Consumers should tolerate additional fields and event types. Introduce breaking Core changes under a new major contract. Introduce incompatible module inputs, tools or artifact formats under a new module version. Keep the old version installed until its queued jobs and callers have migrated.
