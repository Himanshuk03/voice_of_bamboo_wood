ALTER TABLE seller_bank_accounts ADD COLUMN bank_code VARCHAR(4);
UPDATE seller_bank_accounts SET bank_code = LEFT(ifsc, 4);
ALTER TABLE seller_bank_accounts ALTER COLUMN bank_code SET NOT NULL;

-- A seller can have only ONE account per bank (the database enforces it)
CREATE UNIQUE INDEX one_bank_per_seller ON seller_bank_accounts (seller_id, bank_code);