-- Withdrawals return verified AZN credits to the original funding account.
CREATE TABLE ox_azn_returns (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 credit uuid NOT NULL REFERENCES ox_azn_credits(request),
 client_key uuid NOT NULL,
 cents integer NOT NULL CHECK(cents>0),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','review','paid','rejected','cancelled')),
 receipt_hash text UNIQUE,
 created timestamptz NOT NULL DEFAULT clock_timestamp(),
 changed timestamptz NOT NULL DEFAULT clock_timestamp(),
 UNIQUE(credit,client_key),
 CHECK((status='paid')=(receipt_hash IS NOT NULL))
);
CREATE INDEX ox_azn_returns_queue ON ox_azn_returns(status,created);
CREATE VIEW ox_azn_available AS
 SELECT c.uid,c.request,c.credited_at,c.cents AS funded,
 c.cents-COALESCE(sum(r.cents) FILTER(WHERE r.status IN ('pending','review','paid')),0) AS available,
 COALESCE(sum(r.cents) FILTER(WHERE r.status IN ('pending','review')),0) AS reserved,
 COALESCE(sum(r.cents) FILTER(WHERE r.status='paid'),0) AS paid
 FROM ox_azn_credits c LEFT JOIN ox_azn_returns r ON r.credit=c.request
 GROUP BY c.request;
CREATE FUNCTION ox_azn_return_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN
   IF NEW.status<>'pending' THEN RAISE EXCEPTION 'Invalid initial state'; END IF;
 ELSIF NEW.id<>OLD.id OR NEW.credit<>OLD.credit OR NEW.client_key<>OLD.client_key OR NEW.cents<>OLD.cents
    OR NOT ((OLD.status='pending' AND NEW.status IN ('review','cancelled','rejected'))
         OR (OLD.status='review' AND NEW.status IN ('paid','rejected'))) THEN
   RAISE EXCEPTION 'Invalid return transition';
 END IF;
 INSERT INTO ox_azn_events(actor,event,detail)
 VALUES(CASE WHEN NEW.status IN ('pending','cancelled') THEN 'customer' ELSE 'admin' END,
        'withdrawal.'||NEW.status,jsonb_build_object('id',NEW.id,'credit',NEW.credit,'cents',NEW.cents));
 RETURN NEW;
END $$;
CREATE TRIGGER ox_return_log AFTER INSERT OR UPDATE ON ox_azn_returns FOR EACH ROW EXECUTE FUNCTION ox_azn_return_event();
CREATE TRIGGER ox_return_guard BEFORE DELETE ON ox_azn_returns FOR EACH ROW EXECUTE FUNCTION ox_azn_immutable();
