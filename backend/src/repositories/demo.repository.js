const pool = require('../config/db');

// Returns the new row, or undefined if this mobile already requested a demo
exports.create = async ({ name, mobile, email }= {}) => {
  const { rows } = await pool.query(
    `INSERT INTO demo_requests (name, mobile, email) VALUES ($1, $2, $3)
     ON CONFLICT (mobile) DO NOTHING RETURNING *`,
    [name, mobile, email]
  );
  return rows[0];
};