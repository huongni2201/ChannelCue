-- Up Migration
-- Core tables from P01 "Dữ liệu bền vững". Constraints carry the invariants in AGENTS.md.

CREATE TABLE targets (
  target_key     text PRIMARY KEY,
  platform       text NOT NULL CHECK (platform IN ('facebook', 'youtube', 'tiktok')),
  alias          text NOT NULL,
  target_type    text NOT NULL CHECK (target_type IN ('page', 'group', 'channel', 'account')),
  external_id    text,
  display_name   text NOT NULL,
  delivery       text NOT NULL CHECK (delivery IN ('api', 'n8n', 'browser', 'handoff')),
  enabled        boolean NOT NULL DEFAULT false,
  config         jsonb NOT NULL DEFAULT '{}',
  credential_ref text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (platform, alias)
);

CREATE TABLE jobs (
  job_id             text PRIMARY KEY CHECK (job_id LIKE 'CC-%'),
  source             text NOT NULL CHECK (source IN ('sheet', 'desktop')),
  spreadsheet_id     text,
  sheet_id           bigint,
  platform           text NOT NULL CHECK (platform IN ('facebook', 'youtube', 'tiktok')),
  active_revision    integer NOT NULL DEFAULT 1,
  last_error         text,
  sheet_sync_pending boolean NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  CHECK (source = 'desktop' OR (spreadsheet_id IS NOT NULL AND sheet_id IS NOT NULL))
);

CREATE INDEX jobs_sheet_sync_pending_idx ON jobs (updated_at) WHERE sheet_sync_pending;

CREATE TABLE job_revisions (
  job_id             text NOT NULL REFERENCES jobs (job_id),
  revision           integer NOT NULL CHECK (revision > 0),
  target_key         text NOT NULL REFERENCES targets (target_key),
  content            jsonb NOT NULL,              -- snapshot of Sheet B–H or desktop form
  media              jsonb NOT NULL DEFAULT '[]', -- file IDs, versions, checksums, in order
  publish_mode       text CHECK (publish_mode IN ('now', 'scheduled')),
  scheduled_at_input text,                        -- Vietnam time exactly as entered (ADR-0008)
  approved_at        timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (job_id, revision),
  CHECK ((approved_at IS NULL) = (publish_mode IS NULL))
);

CREATE TABLE operations (
  operation_id    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id          text NOT NULL,
  revision        integer NOT NULL,
  operation_type  text NOT NULL CHECK (operation_type IN ('publish')),
  platform        text NOT NULL CHECK (platform IN ('facebook', 'youtube', 'tiktok')),
  status          text NOT NULL DEFAULT 'ready'
                  CHECK (status IN ('ready', 'in_progress', 'confirmed', 'needs_review', 'failed', 'superseded')),
  dispatch_at_utc timestamptz NOT NULL,
  attempt_count   integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz,
  checkpoint      jsonb,
  external_id     text,
  external_url    text,
  error_code      text,
  claimed_at      timestamptz,
  sent_at         timestamptz,
  confirmed_at    timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (job_id, revision) REFERENCES job_revisions (job_id, revision),
  UNIQUE (job_id, revision, operation_type) -- one send per revision (ADR-0007)
);

-- Claim query scans only ready rows per platform (ADR-0003).
CREATE INDEX operations_claim_idx ON operations (platform, dispatch_at_utc) WHERE status = 'ready';

-- Down Migration
DROP TABLE operations;
DROP TABLE job_revisions;
DROP TABLE jobs;
DROP TABLE targets;
