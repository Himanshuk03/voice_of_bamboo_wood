const pool = require('../config/db');

exports.create = async ({ seller_id, name, type, description, price, mrp, stock, image_url }) => {
  const { rows } = await pool.query(
    `INSERT INTO products (seller_id, name, type, description, price, mrp, stock, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [seller_id, name, type, description || null, price, mrp || null, stock, image_url]
  );
  return rows[0];
};

exports.listBySeller = async (sellerId) => {
  const { rows } = await pool.query(
    `SELECT * FROM products WHERE seller_id = $1 AND is_active = TRUE
     ORDER BY updated_at DESC`,
    [sellerId]
  );
  return rows;
};

// The seller_id condition ensures a seller can only modify their own products
exports.update = async (id, sellerId, { name, type, description, price, mrp, stock, image_url }) => {
  const { rows } = await pool.query(
    `UPDATE products
        SET name = $1, type = $2, description = $3, price = $4, mrp = $5, stock = $6,
            image_url = COALESCE($7, image_url), updated_at = NOW()
      WHERE id = $8 AND seller_id = $9 AND is_active = TRUE
      RETURNING *`,
    [name, type, description || null, price, mrp || null, stock, image_url, id, sellerId]
  );
  return rows[0];
};

exports.updateStock = async (id, sellerId, stock) => {
  const { rows } = await pool.query(
    `UPDATE products SET stock = $1, updated_at = NOW()
      WHERE id = $2 AND seller_id = $3 AND is_active = TRUE RETURNING *`,
    [stock, id, sellerId]
  );
  return rows[0];
};

// Soft delete keeps historical order references intact
exports.softDelete = async (id, sellerId) => {
  const { rows } = await pool.query(
    `UPDATE products SET is_active = FALSE, updated_at = NOW()
      WHERE id = $1 AND seller_id = $2 AND is_active = TRUE RETURNING id`,
    [id, sellerId]
  );
  return rows[0];
};

// Public list for Buy Flutes: only active products of approved, active sellers
exports.listPublic = async () => {
  const { rows } = await pool.query(
    `SELECT p.id, p.name, p.type, p.description, p.price, p.mrp, 
       p.stock, p.image_url, p.updated_at, sp.shop_name
       FROM products p
       JOIN seller_profiles sp ON sp.user_id = p.seller_id
       JOIN users u ON u.id = p.seller_id
      WHERE p.is_active = TRUE
        AND sp.approval_status = 'APPROVED'
        AND u.is_active = TRUE
      ORDER BY p.created_at DESC, p.id DESC`
  );
  return rows;
};