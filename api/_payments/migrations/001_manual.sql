-- Execute through scripts/migrate.cjs after the original auth schema is initialized.
CREATE TABLE ox_azn_config (
 id int PRIMARY KEY CHECK(id=1), revision int NOT NULL DEFAULT 1,
 telegram boolean NOT NULL DEFAULT false
);
INSERT INTO ox_azn_config(id) VALUES (1);
CREATE TABLE ox_azn_logos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), png bytea NOT NULL CHECK(octet_length(png)<=120000));
CREATE TABLE ox_azn_methods (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 kind text NOT NULL CHECK (kind IN ('card','crypto','wallet')),
 asset text NOT NULL, network text NOT NULL,
 title jsonb NOT NULL, description jsonb NOT NULL,
 logo text NOT NULL, minimum integer NOT NULL CHECK(minimum BETWEEN 500 AND 100000000),
 enabled boolean NOT NULL DEFAULT true, recommended boolean NOT NULL,
 position int NOT NULL CHECK(position>0),
 CHECK((kind='crypto')=(network<>''))
);
CREATE UNIQUE INDEX ox_azn_network ON ox_azn_methods(asset,network) WHERE kind='crypto';
CREATE TABLE ox_azn_favorites (
 uid uuid NOT NULL REFERENCES ox_login_users(id) ON DELETE CASCADE,
 method uuid NOT NULL REFERENCES ox_azn_methods(id),
 PRIMARY KEY(uid,method)
);
CREATE TABLE ox_azn_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), uid uuid REFERENCES ox_login_users(id) ON DELETE SET NULL,
 member_no bigint NOT NULL, method uuid NOT NULL REFERENCES ox_azn_methods(id),
 recipient_hash text NOT NULL, bank_reference_hash text UNIQUE, snapshot jsonb NOT NULL, cents int NOT NULL CHECK(cents BETWEEN 500 AND 100000000),
 client_key uuid NOT NULL, UNIQUE(uid,client_key),
 created timestamptz NOT NULL DEFAULT now(), changed timestamptz NOT NULL DEFAULT now(),
 expires timestamptz NOT NULL DEFAULT now()+interval '20 minutes',
 status text NOT NULL DEFAULT 'created' CHECK(status IN ('created','pending','under_review','approved','rejected','expired','cancelled')),
 actor text NOT NULL DEFAULT 'customer'
);
CREATE INDEX ox_azn_user ON ox_azn_requests(uid,created DESC);
CREATE INDEX ox_azn_recent ON ox_azn_requests(created DESC);
CREATE INDEX ox_azn_expire ON ox_azn_requests(expires) WHERE status IN ('created','pending','under_review');
CREATE TABLE ox_azn_events (
 seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, request uuid REFERENCES ox_azn_requests(id),
 actor text NOT NULL, event text NOT NULL, at timestamptz NOT NULL DEFAULT clock_timestamp(), detail jsonb,
 UNIQUE(request,event)
);
CREATE TABLE ox_azn_delivery (
 event bigint PRIMARY KEY REFERENCES ox_azn_events(seq),
 state text NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','sending','sent','failed','skipped')),
 tries int NOT NULL DEFAULT 0, available timestamptz NOT NULL DEFAULT now(),
 message_id bigint, last_update timestamptz NOT NULL DEFAULT now()
);
CREATE FUNCTION ox_azn_change() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE eid bigint;
BEGIN
 IF TG_OP='INSERT' THEN
   IF NEW.status <> 'created' THEN RAISE EXCEPTION 'Invalid initial state'; END IF;
 ELSIF NOT (
  (OLD.status='created' AND NEW.status IN ('pending','expired','cancelled')) OR
  (OLD.status='pending' AND NEW.status IN ('under_review','approved','rejected','expired','cancelled')) OR
  (OLD.status='under_review' AND NEW.status IN ('approved','rejected','expired','cancelled'))
 ) THEN RAISE EXCEPTION 'Invalid manual transition';
 END IF;
 INSERT INTO ox_azn_events(request,actor,event) VALUES(NEW.id,NEW.actor,NEW.status) RETURNING seq INTO eid;
 IF NEW.status <> 'created' AND (SELECT telegram FROM ox_azn_config WHERE id=1) THEN
   INSERT INTO ox_azn_delivery(event) VALUES(eid);
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER ox_azn_transition AFTER INSERT OR UPDATE OF status ON ox_azn_requests
 FOR EACH ROW EXECUTE FUNCTION ox_azn_change();
CREATE FUNCTION ox_azn_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Append-only manual audit'; END $$;
CREATE TRIGGER ox_azn_audit_guard BEFORE DELETE OR UPDATE ON ox_azn_events
 FOR EACH ROW EXECUTE FUNCTION ox_azn_immutable();

INSERT INTO ox_azn_methods(kind,asset,network,title,description,logo,minimum,recommended,position)
VALUES ('card','AZN','','{"az":"Kartdan karta","tr":"Karttan karta","en":"Card transfer"}',
'{"az":"Köçürmə bank tətbiqində edilir. Məbləği administrator yoxlayır.","tr":"Banka uygulamasından gönderin. Tutar elle kontrol edilir.","en":"Transfer in your banking app. An administrator checks the amount."}','card',500,true,1);
