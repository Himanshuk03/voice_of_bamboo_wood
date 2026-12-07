CREATE TABLE seller_bank_accounts (
  id               BIGSERIAL PRIMARY KEY,
  seller_id        BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  holder_name      VARCHAR(100) NOT NULL,
  bank_name        VARCHAR(150) NOT NULL,
  branch_name      VARCHAR(150) NOT NULL,
  ifsc             VARCHAR(11)  NOT NULL,
  account_encrypted TEXT NOT NULL,
  account_last4    VARCHAR(4) NOT NULL,
  account_hash     VARCHAR(64) NOT NULL UNIQUE,
  is_primary       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_bank_seller ON seller_bank_accounts(seller_id);

-- At most ONE primary account per seller (the database enforces it)
CREATE UNIQUE INDEX one_primary_per_seller ON seller_bank_accounts(seller_id) WHERE is_primary;

-- Who revealed which account number, and when
CREATE TABLE bank_reveal_log (
  id              BIGSERIAL PRIMARY KEY,
  admin_id        BIGINT REFERENCES users(id) ON DELETE SET NULL,
  seller_id       BIGINT,
  bank_account_id BIGINT,
  revealed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);