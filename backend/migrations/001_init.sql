-- Voice of Bamboo Wood: initial schema
CREATE TABLE users (
  id          BIGSERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  mobile      VARCHAR(15)  NOT NULL UNIQUE,
  email       VARCHAR(150),
  address     TEXT,
  class_type  VARCHAR(10) CHECK (class_type IN ('ONLINE','OFFLINE')),
  role        VARCHAR(10) NOT NULL DEFAULT 'CANDIDATE'
              CHECK (role IN ('ADMIN','CANDIDATE','SELLER')),
  avatar_url  TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE seller_profiles (
  user_id                    BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  shop_name                  VARCHAR(150),
  approval_status            VARCHAR(10) NOT NULL DEFAULT 'PENDING'
                             CHECK (approval_status IN ('PENDING','APPROVED','BLOCKED')),
  razorpay_linked_account_id VARCHAR(100),
  bank_verified              BOOLEAN NOT NULL DEFAULT FALSE,
  created_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE otps (
  id          BIGSERIAL PRIMARY KEY,
  mobile      VARCHAR(15) NOT NULL,
  otp_hash    TEXT NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  attempts    INT NOT NULL DEFAULT 0,
  used        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_otps_mobile ON otps(mobile);

CREATE TABLE products (
  id           BIGSERIAL PRIMARY KEY,
  seller_id    BIGINT NOT NULL REFERENCES users(id),
  name         VARCHAR(150) NOT NULL,
  type         VARCHAR(50)  NOT NULL DEFAULT 'Hindustani',
  description  TEXT,
  price        NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  stock        INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url    TEXT,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_products_seller ON products(seller_id);

CREATE TABLE cart_items (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id  BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity    INT NOT NULL CHECK (quantity > 0),
  UNIQUE (user_id, product_id)
);

CREATE TABLE orders (
  id                   BIGSERIAL PRIMARY KEY,
  candidate_id         BIGINT NOT NULL REFERENCES users(id),
  total_amount         NUMERIC(10,2) NOT NULL,
  ship_name            VARCHAR(100) NOT NULL,
  ship_mobile          VARCHAR(15)  NOT NULL,
  ship_email           VARCHAR(150),
  ship_address         TEXT NOT NULL,
  payment_status       VARCHAR(10) NOT NULL DEFAULT 'PENDING'
                       CHECK (payment_status IN ('PENDING','PAID','FAILED','REFUNDED')),
  razorpay_order_id    VARCHAR(100) UNIQUE,
  razorpay_payment_id  VARCHAR(100),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_orders_candidate ON orders(candidate_id);

CREATE TABLE order_items (
  id                   BIGSERIAL PRIMARY KEY,
  order_id             BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id           BIGINT NOT NULL REFERENCES products(id),
  seller_id            BIGINT NOT NULL REFERENCES users(id),
  product_name         VARCHAR(150) NOT NULL,
  product_image        TEXT,
  price                NUMERIC(10,2) NOT NULL,
  qty                  INT NOT NULL CHECK (qty > 0),
  status               VARCHAR(10) NOT NULL DEFAULT 'PLACED'
                       CHECK (status IN ('PLACED','SHIPPED','DELIVERED','CANCELLED','RETURNED')),
  delivered_at         TIMESTAMPTZ,
  return_until         TIMESTAMPTZ,
  seller_share         NUMERIC(10,2) NOT NULL DEFAULT 0,
  platform_share       NUMERIC(10,2) NOT NULL DEFAULT 0,
  payout_status        VARCHAR(10) NOT NULL DEFAULT 'PENDING'
                       CHECK (payout_status IN ('PENDING','CREDITED')),
  credited_at          TIMESTAMPTZ,
  razorpay_transfer_id VARCHAR(100)
);
CREATE INDEX idx_order_items_order  ON order_items(order_id);
CREATE INDEX idx_order_items_seller ON order_items(seller_id);

CREATE TABLE demo_requests (
  id          BIGSERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  mobile      VARCHAR(15)  NOT NULL UNIQUE,
  status      VARCHAR(10) NOT NULL DEFAULT 'NEW'
              CHECK (status IN ('NEW','CONTACTED')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE courses (
  id           BIGSERIAL PRIMARY KEY,
  title        VARCHAR(150) NOT NULL,
  description  TEXT,
  video_url    TEXT,
  thumbnail    TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);