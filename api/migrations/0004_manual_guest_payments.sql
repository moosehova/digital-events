CREATE TABLE event_pricing_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  name text NOT NULL,
  amount_zmw numeric(12,2) NOT NULL CHECK (amount_zmw >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX event_pricing_options_invitation_idx ON event_pricing_options(invitation_id, is_active);

CREATE TABLE guest_payment_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_id uuid REFERENCES invitation_guests(id) ON DELETE SET NULL,
  pricing_option_id uuid REFERENCES event_pricing_options(id) ON DELETE SET NULL,
  guest_name text NOT NULL,
  description text,
  amount_due_zmw numeric(12,2) NOT NULL CHECK (amount_due_zmw >= 0),
  amount_paid_zmw numeric(12,2) NOT NULL DEFAULT 0 CHECK (amount_paid_zmw >= 0),
  payment_method text CHECK (payment_method IN ('cash','mobile_money','bank_transfer','other')),
  transaction_reference text,
  notes text,
  received_at timestamptz,
  recorded_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (amount_paid_zmw <= amount_due_zmw)
);
CREATE INDEX guest_payment_records_event_idx ON guest_payment_records(invitation_id, created_at DESC);
CREATE INDEX guest_payment_records_guest_idx ON guest_payment_records(guest_id);

CREATE TABLE financial_ledger_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE RESTRICT,
  payment_record_id uuid REFERENCES guest_payment_records(id) ON DELETE RESTRICT,
  entry_type text NOT NULL CHECK (entry_type IN ('manual_guest_payment','online_guest_payment','platform_commission','gateway_fee','refund','withdrawal_reserve','withdrawal_release','withdrawal_paid')),
  amount_zmw numeric(12,2) NOT NULL CHECK (amount_zmw >= 0),
  currency text NOT NULL DEFAULT 'ZMW' CHECK (currency = 'ZMW'),
  description text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX financial_ledger_event_idx ON financial_ledger_entries(invitation_id, created_at DESC);
