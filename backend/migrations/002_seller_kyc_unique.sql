-- 1) Email must be unique (case-insensitive). Empty emails become NULL.
UPDATE users SET email = NULL WHERE email = '';
CREATE UNIQUE INDEX users_email_unique ON users (LOWER(email)) WHERE email IS NOT NULL;

-- 2) Seller KYC and address details
ALTER TABLE seller_profiles
  ADD COLUMN pan_encrypted        TEXT,
  ADD COLUMN pan_last4            VARCHAR(4),
  ADD COLUMN pan_hash             VARCHAR(64) UNIQUE,
  ADD COLUMN aadhaar_encrypted    TEXT,
  ADD COLUMN aadhaar_last4        VARCHAR(4),
  ADD COLUMN aadhaar_hash         VARCHAR(64) UNIQUE,
  ADD COLUMN cur_line1            VARCHAR(200),
  ADD COLUMN cur_line2            VARCHAR(200),
  ADD COLUMN cur_city             VARCHAR(100),
  ADD COLUMN cur_state            VARCHAR(100),
  ADD COLUMN cur_pincode          VARCHAR(6),
  ADD COLUMN cur_country          VARCHAR(50) DEFAULT 'India',
  ADD COLUMN perm_same_as_current BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN perm_line1           VARCHAR(200),
  ADD COLUMN perm_line2           VARCHAR(200),
  ADD COLUMN perm_city            VARCHAR(100),
  ADD COLUMN perm_state           VARCHAR(100),
  ADD COLUMN perm_pincode         VARCHAR(6),
  ADD COLUMN perm_country         VARCHAR(50) DEFAULT 'India',
  ADD COLUMN profile_completed    BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN profile_completed_at TIMESTAMPTZ;