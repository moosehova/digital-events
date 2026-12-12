-- Package tier, so QR check-in (and future Premium-only features) can be gated per event.
ALTER TABLE invitations
  ADD COLUMN package_tier text NOT NULL DEFAULT 'standard' CHECK (package_tier IN ('basic', 'standard', 'premium'));

-- Secure per-guest check-in token (independent of invite_code, which is for the personal invitation link)
-- and the guest's current check-in state.
ALTER TABLE invitation_guests
  ADD COLUMN checkin_token text,
  ADD COLUMN checked_in_at timestamptz,
  ADD COLUMN checked_in_seats integer,
  ADD COLUMN checked_in_by text;

UPDATE invitation_guests
SET checkin_token = replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')
WHERE checkin_token IS NULL;

ALTER TABLE invitation_guests
  ALTER COLUMN checkin_token SET NOT NULL;

CREATE UNIQUE INDEX invitation_guests_checkin_token_unique ON invitation_guests (checkin_token);

-- Append-only audit trail: every scan attempt, manual check-in and reversal.
CREATE TABLE guest_checkin_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_id uuid NOT NULL REFERENCES invitation_guests(id) ON DELETE CASCADE,
  event_type text NOT NULL CHECK (event_type IN ('checked_in', 'duplicate_scan', 'reversed')),
  seats integer,
  performed_by text NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX guest_checkin_events_invitation_idx ON guest_checkin_events (invitation_id, created_at DESC);
CREATE INDEX guest_checkin_events_guest_idx ON guest_checkin_events (guest_id, created_at DESC);
