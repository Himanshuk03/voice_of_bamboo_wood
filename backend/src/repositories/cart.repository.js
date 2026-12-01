const pool = require('../config/db');

// Product is active and its seller is approved
const AVAILABLE = `(p.is_active AND sp.approval_status = 'APPROVED')`;

exports.getCart = async (userId) => {
  const { rows } = await pool.query(
    `SELECT ci.id, ci.product_id, ci.quantity,
            p.name, p.type, p.price, p.stock, p.image_url,
            ${AVAILABLE} AS available
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN seller_profiles sp ON sp.user_id = p.seller_id
      WHERE ci.user_id = $1
      ORDER BY ci.id DESC`,
    [userId]
  );
  return rows;
};

exports.getProductForCart = async (productId) => {
  const { rows } = await pool.query(
    `SELECT p.id, p.stock, ${AVAILABLE} AS available
       FROM products p
       JOIN seller_profiles sp ON sp.user_id = p.seller_id
      WHERE p.id = $1`,
    [productId]
  );
  return rows[0];
};

exports.getItemByProduct = async (userId, productId) => {
  const { rows } = await pool.query(
    'SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2',
    [userId, productId]
  );
  return rows[0];
};

exports.upsertItem = (userId, productId, quantity) =>
  pool.query(
    `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = EXCLUDED.quantity`,
    [userId, productId, quantity]
  );

// user_id filter ensures a user can only access their own cart item
exports.getItemWithProduct = async (itemId, userId) => {
  const { rows } = await pool.query(
    `SELECT ci.id, p.stock, ${AVAILABLE} AS available
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN seller_profiles sp ON sp.user_id = p.seller_id
      WHERE ci.id = $1 AND ci.user_id = $2`,
    [itemId, userId]
  );
  return rows[0];
};

exports.setQuantity = (itemId, userId, quantity) =>
  pool.query('UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3', [
    quantity,
    itemId,
    userId,
  ]);

exports.removeItem = async (itemId, userId) => {
  const result = await pool.query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [
    itemId,
    userId,
  ]);
  return result.rowCount > 0;
};