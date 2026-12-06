CREATE TABLE tenants (
    id uuid PRIMARY KEY,
    name text NOT NULL,
    available_credits bigint NOT NULL DEFAULT 0 CHECK (available_credits >= 0),
    held_credits bigint NOT NULL DEFAULT 0 CHECK (held_credits >= 0)
);

CREATE TABLE memberships (
    tenant_id uuid REFERENCES tenants NOT NULL,
    subject text NOT NULL,
    role text NOT NULL CHECK (role IN ('member', 'admin')),
    PRIMARY KEY (tenant_id, subject)
);

CREATE TABLE module_permissions (
    tenant_id uuid REFERENCES tenants NOT NULL,
    module text NOT NULL,
    max_open_jobs integer NOT NULL CHECK (max_open_jobs BETWEEN 1 AND 100),
    allow_advanced boolean NOT NULL DEFAULT false,
    PRIMARY KEY (tenant_id, module)
);

CREATE TABLE jobs (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES tenants,
    subject text NOT NULL,
    module text NOT NULL,
    operation text NOT NULL,
    tier text NOT NULL CHECK (tier IN ('routine', 'advanced')),
    idempotency_key text NOT NULL,
    input jsonb NOT NULL,
    model_config jsonb NOT NULL,
    credits integer NOT NULL CHECK (credits > 0),
    status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'succeeded', 'failed')),
    failure_code text,
    created_at timestamptz NOT NULL DEFAULT now(),
    started_at timestamptz,
    finished_at timestamptz,
    lease_until timestamptz,
    UNIQUE (tenant_id, id),
    UNIQUE (tenant_id, subject, idempotency_key)
);

CREATE INDEX jobs_queue ON jobs (created_at, id) WHERE status = 'queued';
CREATE INDEX jobs_lease ON jobs (lease_until) WHERE status = 'running';
CREATE INDEX jobs_tenant_module_open ON jobs (tenant_id, module) WHERE status IN ('queued','running');

CREATE TABLE job_events (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tenant_id uuid NOT NULL,
    job_id uuid NOT NULL,
    kind text NOT NULL,
    data jsonb NOT NULL DEFAULT '{}',
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (tenant_id, job_id) REFERENCES jobs (tenant_id, id)
);

CREATE INDEX job_events_job ON job_events (tenant_id, job_id, id);

CREATE TABLE artifacts (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    job_id uuid NOT NULL UNIQUE,
    media_type text NOT NULL,
    contents jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (tenant_id, job_id) REFERENCES jobs (tenant_id, id)
);

CREATE TABLE usage_receipts (
    tenant_id uuid NOT NULL,
    job_id uuid PRIMARY KEY,
    provider text NOT NULL,
    model text NOT NULL,
    status text NOT NULL CHECK (status IN ('pending', 'measured', 'rejected', 'unknown')),
    request_id text,
    input_tokens integer CHECK (input_tokens >= 0),
    output_tokens integer CHECK (output_tokens >= 0),
    cached_tokens integer CHECK (cached_tokens BETWEEN 0 AND input_tokens),
    estimate_usd_nanos bigint CHECK (estimate_usd_nanos >= 0),
    latency_ms integer CHECK (latency_ms >= 0),
    FOREIGN KEY (tenant_id, job_id) REFERENCES jobs (tenant_id, id),
    CHECK ((status = 'measured') = (input_tokens IS NOT NULL AND output_tokens IS NOT NULL
        AND cached_tokens IS NOT NULL AND estimate_usd_nanos IS NOT NULL AND latency_ms IS NOT NULL))
);

CREATE TABLE credit_ledger (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES tenants,
    job_id uuid,
    kind text NOT NULL CHECK (kind IN ('grant', 'reserve', 'consume', 'release', 'redemption')),
    source_ref text NOT NULL,
    available_delta bigint NOT NULL,
    held_delta bigint NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (tenant_id, job_id) REFERENCES jobs (tenant_id, id),
    UNIQUE (tenant_id, kind, source_ref),
    CHECK (
        (kind IN ('grant', 'redemption') AND job_id IS NULL AND available_delta > 0 AND held_delta = 0)
        OR (kind = 'reserve' AND job_id IS NOT NULL AND available_delta < 0 AND held_delta = -available_delta)
        OR (kind = 'consume' AND job_id IS NOT NULL AND available_delta = 0 AND held_delta < 0)
        OR (kind = 'release' AND job_id IS NOT NULL AND available_delta > 0 AND held_delta = -available_delta)
    )
);

CREATE UNIQUE INDEX credit_job_reservation ON credit_ledger (job_id) WHERE kind = 'reserve';
CREATE UNIQUE INDEX credit_job_settlement ON credit_ledger (job_id) WHERE kind IN ('consume', 'release');
