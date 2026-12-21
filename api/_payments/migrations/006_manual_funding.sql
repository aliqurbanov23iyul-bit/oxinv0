-- Keep historical requests and credits. Missing origin IDs stay isolated.
ALTER TABLE ox_azn_config ADD COLUMN receiving_card text;
ALTER TABLE ox_azn_requests ALTER COLUMN method DROP NOT NULL;
ALTER TABLE ox_azn_requests ADD COLUMN payment_tx text;
ALTER TABLE ox_azn_requests ADD COLUMN verified_source text;
ALTER TABLE ox_azn_requests ADD CONSTRAINT ox_source_method CHECK
 (method IS NOT NULL OR (snapshot->>'asset'='USDT' AND snapshot->>'network' IN ('TRC20','BEP20','ERC20')));
CREATE OR REPLACE FUNCTION ox_post_azn_credit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.actor <> 'admin' OR NEW.bank_reference_hash IS NULL OR NEW.verified_source IS NULL OR NOT (
  (NEW.method IS NOT NULL AND NEW.snapshot->>'asset'='AZN' AND NEW.snapshot->>'kind'='card')
  OR (NEW.method IS NULL AND NEW.snapshot->>'asset'='USDT' AND NEW.snapshot->>'kind'='crypto'
    AND NEW.payment_tx IS NOT NULL AND NEW.cents=round((NEW.snapshot->>'units')::numeric * 1.70))
 ) THEN RAISE EXCEPTION 'Invalid funding approval'; END IF;
 INSERT INTO ox_azn_credits(request,uid,cents,bank_reference_hash)
 VALUES(NEW.id,NEW.uid,NEW.cents,NEW.bank_reference_hash);
 RETURN NEW;
END $$;
CREATE TABLE ox_return_parts (
 payout uuid REFERENCES ox_azn_returns(id) NOT NULL,
 credit uuid REFERENCES ox_azn_credits(request) NOT NULL,
 cents integer NOT NULL CHECK(cents>0),
 PRIMARY KEY(payout,credit)
);
INSERT INTO ox_return_parts SELECT id,credit,cents FROM ox_azn_returns;
CREATE INDEX ox_parts_credit ON ox_return_parts(credit);
CREATE TRIGGER ox_parts_guard BEFORE DELETE OR UPDATE ON ox_return_parts FOR EACH ROW EXECUTE FUNCTION ox_azn_immutable();
CREATE OR REPLACE VIEW ox_azn_available AS
 SELECT c.uid,c.request,c.credited_at,c.cents AS funded,
 c.cents-COALESCE(sum(p.cents) FILTER(WHERE r.status IN ('pending','review','paid')),0) AS available,
 COALESCE(sum(p.cents) FILTER(WHERE r.status IN ('pending','review')),0) AS reserved,
 COALESCE(sum(p.cents) FILTER(WHERE r.status='paid'),0) AS paid
 FROM ox_azn_credits c LEFT JOIN ox_return_parts p ON p.credit=c.request LEFT JOIN ox_azn_returns r ON r.id=p.payout
 GROUP BY c.request;
UPDATE ox_azn_config SET revision=revision+1;
ALTER TABLE ox_wallet_directory ADD COLUMN accepting boolean NOT NULL DEFAULT false;
-- Review and cancellation remain available for earlier, smaller withdrawals.
CREATE FUNCTION ox_check_funding_parts() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE total bigint; matching boolean;
BEGIN
 SELECT sum(p.cents),bool_and(x.uid=anchor.uid AND a.snapshot->>'asset'=b.snapshot->>'asset'
 AND a.snapshot->>'network'=b.snapshot->>'network'
 AND (a.id=b.id OR (a.verified_source IS NOT NULL AND a.verified_source=b.verified_source)))
 INTO total,matching FROM ox_return_parts p
 JOIN ox_azn_credits x ON x.request=p.credit JOIN ox_azn_requests a ON a.id=x.request
 JOIN ox_azn_credits anchor ON anchor.request=NEW.credit JOIN ox_azn_requests b ON b.id=anchor.request
 WHERE p.payout=NEW.id;
 IF NEW.cents<5000 OR total IS DISTINCT FROM NEW.cents::bigint OR matching IS NOT TRUE OR EXISTS (
   SELECT 1 FROM ox_return_parts p JOIN ox_azn_available v ON v.request=p.credit WHERE p.payout=NEW.id AND v.available<0
 ) THEN RAISE EXCEPTION 'Withdrawal allocation mismatch'; END IF;
 RETURN NEW;
END $$;
CREATE CONSTRAINT TRIGGER ox_check_funding_parts AFTER INSERT ON ox_azn_returns
 DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION ox_check_funding_parts();
