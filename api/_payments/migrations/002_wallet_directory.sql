CREATE TABLE ox_wallet_directory (
 asset text NOT NULL,
 network text NOT NULL,
 address text NOT NULL CHECK (char_length(address) BETWEEN 24 AND 100),
 memo text NOT NULL DEFAULT '' CHECK (char_length(memo)<=48),
 visible boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (asset,network)
);
UPDATE ox_azn_config SET revision=revision+1;
