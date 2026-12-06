ALTER TABLE jobs ADD COLUMN charged_credits integer NOT NULL DEFAULT 0
    CHECK (charged_credits BETWEEN 0 AND credits);

UPDATE jobs AS j SET charged_credits = -entry.held_delta
FROM credit_ledger AS entry
WHERE entry.job_id = j.id AND entry.kind = 'consume';
