-- Payment columns on orders
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS ship_line1     VARCHAR(200),
  ADD COLUMN IF NOT EXISTS ship_line2     VARCHAR(200),
  ADD COLUMN IF NOT EXISTS ship_city      VARCHAR(100),
  ADD COLUMN IF NOT EXISTS ship_state     VARCHAR(100),
  ADD COLUMN IF NOT EXISTS ship_pincode   VARCHAR(6),
  ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30),
  ADD COLUMN IF NOT EXISTS razorpay_fee   NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS razorpay_tax   NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS paid_at        TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS payment_note   TEXT;

-- Options, engraving and tracking on each ordered flute
ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS holding_style    VARCHAR(10),
  ADD COLUMN IF NOT EXISTS thread_option    VARCHAR(10),
  ADD COLUMN IF NOT EXISTS thread_color1    VARCHAR(20),
  ADD COLUMN IF NOT EXISTS thread_color2    VARCHAR(20),
  ADD COLUMN IF NOT EXISTS flute_type       VARCHAR(25),
  ADD COLUMN IF NOT EXISTS engrave_text     VARCHAR(15),
  ADD COLUMN IF NOT EXISTS tracking_courier VARCHAR(60),
  ADD COLUMN IF NOT EXISTS tracking_number  VARCHAR(60),
  ADD COLUMN IF NOT EXISTS shipped_at       TIMESTAMPTZ;

ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS engrave_text VARCHAR(15);

CREATE INDEX IF NOT EXISTS idx_orders_status_date ON orders(payment_status, created_at DESC);

-- One Razorpay payment can belong to only one order
CREATE UNIQUE INDEX IF NOT EXISTS orders_payment_unique
  ON orders(razorpay_payment_id) WHERE razorpay_payment_id IS NOT NULL;