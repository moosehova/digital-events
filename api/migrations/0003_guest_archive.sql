ALTER TABLE invitation_guests ADD COLUMN archived_at timestamptz;
CREATE INDEX invitation_guests_active_idx ON invitation_guests (invitation_id, created_at DESC) WHERE archived_at IS NULL;
