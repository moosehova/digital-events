ALTER TABLE guest_payment_accounts
  ADD COLUMN source text NOT NULL DEFAULT 'admin' CHECK (source IN ('admin', 'guest_rsvp')),
  ADD COLUMN needs_review boolean NOT NULL DEFAULT false,
  ADD COLUMN review_reason text;
