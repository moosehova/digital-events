CREATE TABLE couples (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL,
  email text NOT NULL,
  phone text,
  status text NOT NULL DEFAULT 'lead' CHECK (status IN ('lead','onboarding','active','completed','archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX couples_email_unique ON couples (lower(email));
CREATE TABLE invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  theme_id text NOT NULL CHECK (theme_id IN ('royal','ivory','emerald','chitenge','blush','sage')),
  title text,
  partner_one text NOT NULL,
  partner_two text NOT NULL,
  event_date timestamptz NOT NULL,
  timezone text NOT NULL DEFAULT 'Africa/Lusaka',
  ceremony_name text,
  ceremony_address text,
  reception_name text,
  reception_address text,
  map_url text,
  story text,
  programme jsonb NOT NULL DEFAULT '[]'::jsonb,
  gift_details jsonb NOT NULL DEFAULT '{}'::jsonb,
  music_url text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX invitations_couple_id_idx ON invitations (couple_id);
CREATE INDEX invitations_status_event_date_idx ON invitations (status, event_date);
CREATE TABLE invitation_guests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text,
  phone text,
  invite_code text NOT NULL,
  max_guests integer NOT NULL DEFAULT 1 CHECK (max_guests BETWEEN 1 AND 20),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (invitation_id, invite_code)
);
CREATE INDEX invitation_guests_invitation_id_idx ON invitation_guests (invitation_id);
CREATE TABLE rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_id uuid REFERENCES invitation_guests(id) ON DELETE SET NULL,
  guest_name text NOT NULL,
  response text NOT NULL CHECK (response IN ('accepted','declined','maybe')),
  guest_count integer NOT NULL DEFAULT 1 CHECK (guest_count BETWEEN 0 AND 20),
  message text,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX rsvps_guest_unique ON rsvps (guest_id) WHERE guest_id IS NOT NULL;
CREATE INDEX rsvps_invitation_submitted_idx ON rsvps (invitation_id, submitted_at DESC);
CREATE TABLE invitation_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  media_type text NOT NULL CHECK (media_type IN ('cover','gallery','audio','document')),
  storage_url text NOT NULL,
  alt_text text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX invitation_media_invitation_position_idx ON invitation_media (invitation_id, position);
CREATE TABLE admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  display_name text NOT NULL,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('owner','admin','editor','support')),
  is_active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_admin_id uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  invitation_id uuid REFERENCES invitations(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_logs_invitation_created_idx ON audit_logs (invitation_id, created_at DESC);
CREATE INDEX audit_logs_actor_created_idx ON audit_logs (actor_admin_id, created_at DESC);
