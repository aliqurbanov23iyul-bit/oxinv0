-- Only new, manually verified transfers. No retroactive credits.
CREATE TABLE ox_azn_credits (
 request uuid PRIMARY KEY REFERENCES ox_azn_requests(id),
 uid uuid NOT NULL REFERENCES ox_login_users(id),
 cents integer NOT NULL CHECK (cents BETWEEN 500 AND 100000000),
 bank_reference_hash text NOT NULL UNIQUE,
 credited_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX ox_azn_credit_owner ON ox_azn_credits(uid);
CREATE TRIGGER ox_azn_credit_guard BEFORE UPDATE OR DELETE ON ox_azn_credits
 FOR EACH ROW EXECUTE FUNCTION ox_azn_immutable();
CREATE FUNCTION ox_post_azn_credit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.actor <> 'admin' OR NEW.bank_reference_hash IS NULL OR
    NEW.snapshot->>'asset' IS DISTINCT FROM 'AZN' OR NEW.snapshot->>'kind' IS DISTINCT FROM 'card'
 THEN RAISE EXCEPTION 'Invalid AZN approval'; END IF;
 INSERT INTO ox_azn_credits(request,uid,cents,bank_reference_hash)
 VALUES(NEW.id,NEW.uid,NEW.cents,NEW.bank_reference_hash);
 RETURN NEW;
END $$;
CREATE TRIGGER ox_azn_post_credit AFTER UPDATE OF status ON ox_azn_requests
 FOR EACH ROW WHEN (NEW.status='approved' AND OLD.status IN ('pending','under_review'))
 EXECUTE FUNCTION ox_post_azn_credit();
