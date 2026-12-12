ALTER TABLE invitations
  ADD COLUMN allow_price_selection boolean NOT NULL DEFAULT false;

ALTER TABLE rsvps
  ADD COLUMN pricing_option_id uuid REFERENCES event_pricing_options(id) ON DELETE SET NULL;

CREATE INDEX rsvps_pricing_option_idx
  ON rsvps (pricing_option_id)
  WHERE pricing_option_id IS NOT NULL;
