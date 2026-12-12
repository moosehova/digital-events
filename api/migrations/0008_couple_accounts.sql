-- Links a couple profile to the Better Auth account(s) that can manage it.
CREATE TABLE couple_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  member_role text NOT NULL DEFAULT 'owner' CHECK (member_role IN ('owner', 'partner')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'removed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (couple_id, user_id)
);
CREATE INDEX couple_members_user_idx ON couple_members (user_id) WHERE status = 'active';
CREATE INDEX couple_members_couple_idx ON couple_members (couple_id) WHERE status = 'active';

-- Pending invitations for a partner to join an existing couple account.
CREATE TABLE couple_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  email text NOT NULL,
  token text NOT NULL UNIQUE,
  invited_by text NOT NULL REFERENCES "user"(id),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'revoked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  accepted_at timestamptz
);
CREATE INDEX couple_invites_couple_idx ON couple_invites (couple_id);

-- The existing admin account predates email verification; don't lock it out.
UPDATE "user" SET "emailVerified" = true WHERE role = 'admin';
