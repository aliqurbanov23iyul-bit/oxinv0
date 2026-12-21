CREATE TABLE IF NOT EXISTS ox_broker_key (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 sealed bytea NOT NULL,
 updated timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON ox_broker_key FROM PUBLIC;
