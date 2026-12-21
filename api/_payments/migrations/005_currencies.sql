-- AZN and USD remain in their existing ledgers. Missing rows have a zero balance.
CREATE TABLE ox_currency_balances (
 uid uuid NOT NULL REFERENCES ox_login_users(id) ON DELETE CASCADE,
 currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$' AND currency NOT IN ('AZN','USD')),
 minor bigint NOT NULL DEFAULT 0 CHECK (minor >= 0),
 PRIMARY KEY(uid,currency)
);
