CREATE TABLE lipila_collection_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE RESTRICT,
  account_id uuid NOT NULL REFERENCES guest_payment_accounts(id) ON DELETE RESTRICT,
  reference_id uuid NOT NULL UNIQUE,
  lipila_identifier text,
  external_id text,
  amount_zmw numeric(12,2) NOT NULL CHECK (amount_zmw > 0),
  account_number text NOT NULL,
  currency text NOT NULL DEFAULT 'ZMW' CHECK (currency = 'ZMW'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','successful','failed','reconciliation_required')),
  provider_status text,
  provider_message text,
  environment text NOT NULL CHECK (environment IN ('sandbox','production')),
  provider_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  payment_record_id uuid REFERENCES guest_payment_records(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
CREATE INDEX lipila_collection_account_idx ON lipila_collection_transactions(account_id, created_at DESC);
CREATE INDEX lipila_collection_status_idx ON lipila_collection_transactions(status, created_at DESC);

CREATE TABLE lipila_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webhook_id text NOT NULL UNIQUE,
  reference_id uuid,
  event_type text,
  payload jsonb NOT NULL,
  signature_verified boolean NOT NULL DEFAULT false,
  processing_status text NOT NULL DEFAULT 'received' CHECK (processing_status IN ('received','processed','ignored','rejected','failed')),
  processing_error text,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);
CREATE INDEX lipila_webhook_reference_idx ON lipila_webhook_events(reference_id);
