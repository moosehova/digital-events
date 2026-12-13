-- Package tiers became paid, one-time purchases this phase. A new wedding must start at the
-- lowest tier so all three tiers (Basic/Standard/Premium) are real, purchasable upgrades --
-- starting at 'standard' made Basic unsellable, since activateInvoice() only allows upgrades.
-- Existing weddings keep whatever tier they already have; only the default for new rows changes.
ALTER TABLE invitations ALTER COLUMN package_tier SET DEFAULT 'basic';
