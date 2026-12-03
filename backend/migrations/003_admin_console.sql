-- MRP for the "MRP / Discount / Buy-At" price display
ALTER TABLE products ADD COLUMN mrp NUMERIC(10,2) CHECK (mrp IS NULL OR mrp >= 0);

-- Sellers are active only when approved
UPDATE users u
   SET is_active = (sp.approval_status = 'APPROVED')
  FROM seller_profiles sp
 WHERE sp.user_id = u.id;