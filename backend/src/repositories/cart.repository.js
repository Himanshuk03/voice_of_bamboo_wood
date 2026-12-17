const pool = require('../config/db');

// "available" = product not deleted AND approved by admin
const AVAILABLE = `(p.is_active AND p.approval_status = 'APPROVED')`;

exports.getCart = async (userId) => {
  const { rows } = await pool.query(
    `SELECT ci.id, ci.product_id, ci.quantity,
                        ci.holding_style, ci.thread_option, ci.thread_color1, ci.thread_color2, ci.flute_type, ci.engrave_text,
            p.name, p.type, p.price, p.mrp, p.stock, p.image_url, p.flute_types,
            ${AVAILABLE} AS available
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
      WHERE ci.user_id = $1
      ORDER BY ci.id DESC`,
    [userId]
  );
  return rows;
};

exports.getProductForCart = async (productId) => {
  const { rows } = await pool.query(
    `SELECT p.id, p.stock, p.flute_types, ${AVAILABLE} AS available FROM products p WHERE p.id = $1`,
    [productId]
  );
  return rows[0];
};

exports.getItemByProduct = async (userId, productId) => {
  const { rows } = await pool.query(
        `SELECT id, quantity, holding_style, thread_option, thread_color1, thread_color2, flute_type, engrave_text
       FROM cart_items WHERE user_id = $1 AND product_id = $2`,
    [userId, productId]
  );
  return rows[0];
};

exports.upsertItem = (userId, productId, quantity, o) =>
  pool.query(
    `INSERT INTO cart_items (user_id, product_id, quantity, holding_style, thread_option, thread_color1, thread_color2, flute_type, engrave_text)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (user_id, product_id) DO UPDATE SET
       quantity = EXCLUDED.quantity,
       holding_style = EXCLUDED.holding_style, thread_option = EXCLUDED.thread_option,
       thread_color1 = EXCLUDED.thread_color1, thread_color2 = EXCLUDED.thread_color2,
       flute_type = EXCLUDED.flute_type, engrave_text = EXCLUDED.engrave_text`,
    [userId, productId, quantity, o.holding_style, o.thread_option, o.thread_color1, o.thread_color2, o.flute_type, o.engrave_text]
  );

// The user_id condition means nobody can touch another person's cart
exports.getItemWithProduct = async (itemId, userId) => {
  const { rows } = await pool.query(
    `SELECT ci.id, p.stock, p.flute_types, ${AVAILABLE} AS available
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
      WHERE ci.id = $1 AND ci.user_id = $2`,
    [itemId, userId]
  );
  return rows[0];
};

exports.setQuantity = (itemId, userId, quantity) =>
  pool.query('UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3', [quantity, itemId, userId]);

exports.setOptions = (itemId, userId, o) =>
  pool.query(
    `UPDATE cart_items SET holding_style = $3, thread_option = $4, thread_color1 = $5, thread_color2 = $6,
            flute_type = $7, engrave_text = $8
      WHERE id = $1 AND user_id = $2`,
    [itemId, userId, o.holding_style, o.thread_option, o.thread_color1, o.thread_color2, o.flute_type, o.engrave_text]
  );

exports.removeItem = async (itemId, userId) => {
  const result = await pool.query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [itemId, userId]);
  return result.rowCount > 0;
};