const pool = require('../config/db');

exports.getProfile = async (userId) => {
  const { rows } = await pool.query('SELECT * FROM seller_profiles WHERE user_id = $1', [userId]);
  return rows[0];
};

// Returns the new row, or undefined if the user already applied
exports.createApplication = async ({ userId, shop_name, email }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO seller_profiles (user_id, shop_name) VALUES ($1, $2)
       ON CONFLICT (user_id) DO NOTHING RETURNING *`,
      [userId, shop_name]
    );
    if (rows[0] && email) {
      await client.query('UPDATE users SET email = $1 WHERE id = $2', [email, userId]);
    }
    await client.query('COMMIT');
    return rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};