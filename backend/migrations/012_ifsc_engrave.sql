CREATE TABLE ifsc_branches (
  ifsc      VARCHAR(11) PRIMARY KEY,
  bank      VARCHAR(150) NOT NULL,
  branch    VARCHAR(200) NOT NULL,
  district  VARCHAR(100),
  state     VARCHAR(100),
  city      VARCHAR(100),
  address   TEXT
);
CREATE INDEX idx_ifsc_bank_state_district ON ifsc_branches (bank, state, district);

-- Optional name to engrave on the flute (max 15 characters)
ALTER TABLE cart_items  ADD COLUMN engrave_text VARCHAR(15);
ALTER TABLE order_items ADD COLUMN engrave_text VARCHAR(15);