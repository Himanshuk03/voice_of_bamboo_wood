-- Seller: address proof and shipping-from
ALTER TABLE seller_profiles
  ADD COLUMN ship_from        VARCHAR(10) CHECK (ship_from IN ('CURRENT','PERMANENT')),
  ADD COLUMN addr_proof_type  VARCHAR(20) CHECK (addr_proof_type IN
    ('AADHAAR','VOTER_ID','DRIVING_LICENCE','PASSPORT','RATION_CARD','UTILITY_BILL','BANK_STATEMENT','RENT_AGREEMENT','OTHER')),
  ADD COLUMN addr_proof_other VARCHAR(100);

-- Sellers who already completed the profile ship from the current address until they change it
UPDATE seller_profiles SET ship_from = 'CURRENT' WHERE profile_completed = TRUE;

CREATE TABLE seller_address_proofs (
  id         BIGSERIAL PRIMARY KEY,
  seller_id  BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file       VARCHAR(100) NOT NULL,
  position   INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_address_proofs_seller ON seller_address_proofs(seller_id, position);

-- cart_items: candidate name and seller name (filled automatically)
ALTER TABLE cart_items
  ADD COLUMN candidate_name VARCHAR(100),
  ADD COLUMN seller_id      BIGINT REFERENCES users(id) ON DELETE CASCADE,
  ADD COLUMN seller_name    VARCHAR(100);

UPDATE cart_items c
   SET candidate_name = u.name, seller_id = p.seller_id, seller_name = s.name
  FROM users u, products p, users s
 WHERE u.id = c.user_id AND p.id = c.product_id AND s.id = p.seller_id;

CREATE OR REPLACE FUNCTION fill_cart_names() RETURNS trigger AS $$
BEGIN
  SELECT u.name INTO NEW.candidate_name FROM users u WHERE u.id = NEW.user_id;
  SELECT p.seller_id, s.name INTO NEW.seller_id, NEW.seller_name
    FROM products p JOIN users s ON s.id = p.seller_id WHERE p.id = NEW.product_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER cart_fill_names
  BEFORE INSERT OR UPDATE OF user_id, product_id ON cart_items
  FOR EACH ROW EXECUTE FUNCTION fill_cart_names();

-- If a candidate or seller changes their name, the cart rows follow
CREATE OR REPLACE FUNCTION sync_cart_names() RETURNS trigger AS $$
BEGIN
  IF NEW.name IS DISTINCT FROM OLD.name THEN
    UPDATE cart_items SET candidate_name = NEW.name WHERE user_id = NEW.id;
    UPDATE cart_items SET seller_name = NEW.name WHERE seller_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_name_sync
  AFTER UPDATE OF name ON users
  FOR EACH ROW EXECUTE FUNCTION sync_cart_names();