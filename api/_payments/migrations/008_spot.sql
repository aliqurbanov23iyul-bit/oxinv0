-- Firm, all-or-nothing AZN spot quotes. A quote holds nothing until confirmed.
CREATE TABLE ox_spot_orders (
 id uuid PRIMARY KEY,
 uid uuid NOT NULL REFERENCES ox_login_users(id),
 asset text NOT NULL CHECK(asset IN ('BTC','ETH','SOL')),
 side text NOT NULL CHECK(side IN ('buy','sell')),
 cents integer NOT NULL CHECK(cents BETWEEN 1 AND 100000000),
 units bigint NOT NULL CHECK(units BETWEEN 1 AND 9007199254740991),
 fee integer NOT NULL CHECK(fee>=0 AND fee<cents),
 provider text NOT NULL,
 quote text NOT NULL,
 expires timestamptz NOT NULL,
 status text NOT NULL DEFAULT 'quoted' CHECK(status IN ('quoted','pending','filled','rejected')),
 receipt text,
 created timestamptz NOT NULL DEFAULT clock_timestamp(),
 submitted timestamptz,
 finished timestamptz,
 UNIQUE(provider,quote),
 UNIQUE(provider,receipt),
 CHECK ((status='quoted')=(submitted IS NULL)),
 CHECK ((status='filled')=(receipt IS NOT NULL)),
 CHECK ((status IN ('filled','rejected'))=(finished IS NOT NULL))
);
CREATE INDEX ox_spot_customer ON ox_spot_orders(uid,submitted DESC);
CREATE UNIQUE INDEX ox_spot_waiting ON ox_spot_orders(uid) WHERE status='pending';

-- Each unit stays associated with its initial funding source, including on resale.
CREATE TABLE ox_spot_parts (
 trade uuid NOT NULL REFERENCES ox_spot_orders(id),
 credit uuid NOT NULL REFERENCES ox_azn_credits(request),
 cents integer NOT NULL CHECK(cents>=0),
 units bigint NOT NULL CHECK(units>=0),
 PRIMARY KEY(trade,credit)
);
CREATE INDEX ox_spot_source ON ox_spot_parts(credit);
CREATE TRIGGER ox_spot_part_guard BEFORE UPDATE OR DELETE ON ox_spot_parts
 FOR EACH ROW EXECUTE FUNCTION ox_azn_immutable();
CREATE TRIGGER ox_spot_order_guard BEFORE DELETE ON ox_spot_orders
 FOR EACH ROW WHEN (OLD.status <> 'quoted') EXECUTE FUNCTION ox_azn_immutable();

CREATE VIEW ox_spot_inventory AS
 SELECT o.uid, p.credit, o.asset, sum(CASE
  WHEN o.side='sell' THEN -p.units WHEN o.status='filled' THEN p.units ELSE 0 END)::bigint AS units
 FROM ox_spot_orders o JOIN ox_spot_parts p ON p.trade=o.id
 WHERE o.status IN ('pending','filled') GROUP BY o.uid,p.credit,o.asset;

-- Do not join raw payouts to raw trades: that would multiply amounts.
CREATE OR REPLACE VIEW ox_azn_available AS
 WITH payouts AS (
   SELECT p.credit,
    sum(p.cents) FILTER (WHERE r.status IN ('pending','review')) AS held,
    sum(p.cents) FILTER (WHERE r.status='paid') AS paid
   FROM ox_return_parts p JOIN ox_azn_returns r ON r.id=p.payout GROUP BY p.credit
 ), trades AS (
   SELECT p.credit,
    sum(p.cents) FILTER (WHERE o.status='pending' AND o.side='buy') AS held,
    sum(CASE WHEN o.side='buy' THEN -p.cents ELSE p.cents END)
      FILTER (WHERE o.status='filled') AS net
   FROM ox_spot_parts p JOIN ox_spot_orders o ON o.id=p.trade GROUP BY p.credit
 )
 SELECT c.uid,c.request,c.credited_at,c.cents AS funded,
  c.cents-coalesce(r.held,0)-coalesce(r.paid,0)-coalesce(t.held,0)+coalesce(t.net,0) AS available,
  coalesce(r.held,0)+coalesce(t.held,0) AS reserved,coalesce(r.paid,0) AS paid
 FROM ox_azn_credits c LEFT JOIN payouts r ON r.credit=c.request LEFT JOIN trades t ON t.credit=c.request;

CREATE FUNCTION ox_spot_transition() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF (to_jsonb(NEW)-ARRAY['status','submitted','finished','receipt']) IS DISTINCT FROM
    (to_jsonb(OLD)-ARRAY['status','submitted','finished','receipt']) OR NOT (
      (OLD.status='quoted' AND NEW.status='pending' AND NEW.submitted<OLD.expires) OR
      (OLD.status='pending' AND NEW.status IN ('filled','rejected') AND NEW.submitted=OLD.submitted)
    ) THEN RAISE EXCEPTION 'Invalid spot transition'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER ox_spot_status BEFORE UPDATE ON ox_spot_orders
 FOR EACH ROW EXECUTE FUNCTION ox_spot_transition();

CREATE FUNCTION ox_spot_check() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE cash bigint; qty numeric; valid boolean;
BEGIN
 SELECT sum(p.cents),sum(p.units),bool_and(a.uid=NEW.uid AND a.available>=0 AND coalesce(i.units,0)>=0)
 INTO cash,qty,valid
 FROM ox_spot_parts p JOIN ox_azn_available a ON a.request=p.credit
 LEFT JOIN ox_spot_inventory i ON i.uid=a.uid AND i.credit=p.credit AND i.asset=NEW.asset
 WHERE p.trade=NEW.id;
 IF cash IS DISTINCT FROM NEW.cents::bigint OR qty IS DISTINCT FROM NEW.units::numeric OR valid IS NOT TRUE
 THEN RAISE EXCEPTION 'Invalid spot allocation'; END IF;
 RETURN NEW;
END $$;
CREATE CONSTRAINT TRIGGER ox_spot_check AFTER UPDATE ON ox_spot_orders
 DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION ox_spot_check();
