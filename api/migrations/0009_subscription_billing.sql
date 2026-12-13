-- A couple's purchase of a package tier for one of their weddings, paid via Lipila
-- (mobile money / card) or recorded manually by an admin (e.g. bank transfer, comp).
CREATE TABLE subscription_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  package_tier text NOT NULL CHECK (package_tier IN ('basic', 'standard', 'premium')),
  amount_zmw numeric(10,2) NOT NULL,
  currency text NOT NULL DEFAULT 'ZMW',
  method text NOT NULL CHECK (method IN ('mobile_money', 'card', 'manual')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'paid', 'failed', 'cancelled', 'refunded')),
  provider_reference_id text NOT NULL UNIQUE,
  provider_identifier text,
  initiated_by text NOT NULL REFERENCES "user"(id),
  failure_reason text,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX subscription_invoices_invitation_idx ON subscription_invoices (invitation_id);
CREATE INDEX subscription_invoices_couple_idx ON subscription_invoices (couple_id);

-- DB-level race safety: two concurrent checkout requests for the same wedding can never
-- both create an active invoice (the second fails this constraint, not just an app check).
CREATE UNIQUE INDEX subscription_invoices_one_active_per_invitation
  ON subscription_invoices (invitation_id) WHERE status IN ('pending', 'processing');

-- One idempotency record per Lipila webhook-id, so a retried webhook is a safe no-op
-- ONLY once it has actually finished processing (status='completed'). A webhook that
-- failed partway (e.g. the authoritative status check errored) stays 'processing'/'failed'
-- so a retry from Lipila picks the work back up instead of being silently swallowed.
CREATE TABLE subscription_webhook_events (
  webhook_id text PRIMARY KEY,
  invoice_id uuid REFERENCES subscription_invoices(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'failed')),
  note text,
  raw_payload jsonb NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
