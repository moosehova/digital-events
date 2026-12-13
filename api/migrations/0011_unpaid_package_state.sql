-- Digital Events is a three-tier PAID product (Basic K400 / Standard K600 / Premium K950) --
-- every tier requires payment, so a brand-new wedding must start with no package active, not a
-- free Basic. Adds 'none' as the real starting state. Existing weddings keep whatever tier they
-- already have (grandfathered under the earlier free-by-default model) -- only the default for
-- NEW invitations changes.
ALTER TABLE invitations DROP CONSTRAINT invitations_package_tier_check;
ALTER TABLE invitations ADD CONSTRAINT invitations_package_tier_check
  CHECK (package_tier IN ('none', 'basic', 'standard', 'premium'));
ALTER TABLE invitations ALTER COLUMN package_tier SET DEFAULT 'none';
