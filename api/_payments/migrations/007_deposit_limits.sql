-- Preserve existing amounts, configured minimums and withdrawal rules.
ALTER TABLE ox_azn_methods DROP CONSTRAINT ox_azn_methods_minimum_check,
  ADD CONSTRAINT ox_azn_methods_minimum_check CHECK(minimum BETWEEN 1 AND 100000000);
ALTER TABLE ox_azn_requests DROP CONSTRAINT ox_azn_requests_cents_check,
  ADD CONSTRAINT ox_azn_requests_cents_check CHECK(cents BETWEEN 1 AND 100000000),
  ADD COLUMN receiving_last4 text CHECK(receiving_last4 ~ '^[0-9]{4}$');
ALTER TABLE ox_azn_credits DROP CONSTRAINT ox_azn_credits_cents_check,
  ADD CONSTRAINT ox_azn_credits_cents_check CHECK(cents BETWEEN 1 AND 100000000);
ALTER TABLE ox_azn_config ADD COLUMN usdt_minimum integer NOT NULL DEFAULT 500
  CHECK(usdt_minimum BETWEEN 1 AND 99999999);
