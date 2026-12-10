-- Seller: which flute types are provided (one or both)
ALTER TABLE products ADD COLUMN flute_types TEXT[];
UPDATE products SET flute_types = ARRAY[flute_type] WHERE flute_type IS NOT NULL;
ALTER TABLE products ADD CONSTRAINT flute_types_valid CHECK (
  flute_types IS NULL OR (
    cardinality(flute_types) BETWEEN 1 AND 2
    AND flute_types <@ ARRAY['NATURAL_KNOT_BAMBOO','ARTIFICIAL_CORK']::text[]
  )
);

-- Candidate: options chosen for each cart line
ALTER TABLE cart_items
  ADD COLUMN holding_style VARCHAR(10) CHECK (holding_style IN ('LEFT','RIGHT')),
  ADD COLUMN thread_option VARCHAR(10) CHECK (thread_option IN ('DEFAULT','NONE','CUSTOM')),
  ADD COLUMN thread_color1 VARCHAR(20),
  ADD COLUMN thread_color2 VARCHAR(20),
  ADD COLUMN flute_type    VARCHAR(25) CHECK (flute_type IN ('NATURAL_KNOT_BAMBOO','ARTIFICIAL_CORK'));