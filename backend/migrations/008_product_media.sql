CREATE TABLE product_images (
  id          BIGSERIAL PRIMARY KEY,
  product_id  BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  position    INT NOT NULL DEFAULT 0
);
CREATE INDEX idx_product_images_product ON product_images(product_id, position);

-- Move the existing single image of each product into the new table
INSERT INTO product_images (product_id, url, position)
SELECT id, image_url, 0 FROM products WHERE image_url IS NOT NULL;

ALTER TABLE products
  ADD COLUMN model_url       TEXT,
  ADD COLUMN holding_style   VARCHAR(10) CHECK (holding_style IN ('LEFT','RIGHT')),
  ADD COLUMN thread_option   VARCHAR(10) CHECK (thread_option IN ('DEFAULT','NONE','CUSTOM')),
  ADD COLUMN thread_color1   VARCHAR(20),
  ADD COLUMN thread_color2   VARCHAR(20),
  ADD COLUMN flute_type      VARCHAR(25) CHECK (flute_type IN ('NATURAL_KNOT_BAMBOO','ARTIFICIAL_CORK')),
  ADD COLUMN approval_status VARCHAR(10) NOT NULL DEFAULT 'PENDING'
             CHECK (approval_status IN ('PENDING','APPROVED','BLOCKED'));

-- Products that already exist stay visible
UPDATE products SET approval_status = 'APPROVED';