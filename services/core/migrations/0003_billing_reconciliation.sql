ALTER TABLE jobs ADD COLUMN billing_status text NOT NULL DEFAULT 'reserved'
    CHECK (billing_status IN ('reserved', 'review', 'charged', 'released', 'awaiting_credits'));

UPDATE jobs SET billing_status = CASE WHEN charged_credits > 0 THEN 'charged' ELSE 'released' END
WHERE status IN ('succeeded', 'failed');

ALTER TABLE usage_receipts
    ADD COLUMN confirmed_cost_usd_nanos bigint CHECK (confirmed_cost_usd_nanos >= 0),
    ADD COLUMN reconciliation_ref text CHECK (length(reconciliation_ref) BETWEEN 1 AND 200),
    ADD COLUMN reconciled_at timestamptz,
    ADD CHECK ((confirmed_cost_usd_nanos IS NULL) = (reconciliation_ref IS NULL)
        AND (reconciliation_ref IS NULL) = (reconciled_at IS NULL)),
    ADD UNIQUE (provider, reconciliation_ref);

-- A late debit can follow a historical release. The original entries stay immutable.
ALTER TABLE credit_ledger DROP CONSTRAINT credit_ledger_kind_check, DROP CONSTRAINT credit_ledger_check;
ALTER TABLE credit_ledger
    ADD CHECK (kind IN ('grant', 'reserve', 'consume', 'release', 'redemption', 'reconcile')),
    ADD CHECK (
        (kind IN ('grant', 'redemption') AND job_id IS NULL AND available_delta > 0 AND held_delta = 0)
        OR (kind = 'reserve' AND job_id IS NOT NULL AND available_delta < 0 AND held_delta = -available_delta)
        OR (kind = 'consume' AND job_id IS NOT NULL AND available_delta = 0 AND held_delta < 0)
        OR (kind = 'release' AND job_id IS NOT NULL AND available_delta > 0 AND held_delta = -available_delta)
        OR (kind = 'reconcile' AND job_id IS NOT NULL AND available_delta < 0 AND held_delta = 0)
    );

CREATE UNIQUE INDEX credit_job_late_debit ON credit_ledger (job_id) WHERE kind = 'reconcile';
