const pool = require('../config/db');

// Returns the new row, or undefined if this mobile already requested a demo.
// If a candidate account already exists with this mobile, the two are linked.
exports.create = async ({ name, mobile, email }) => {
  const { rows } = await pool.query(
    'INSERT INTO demo_requests (name, mobile, email, user_id) VALUES ($1, $2::varchar, $3, (SELECT id FROM users WHERE mobile = $2::varchar AND role = \'CANDIDATE\')) ON CONFLICT (mobile) DO NOTHING RETURNING *',
    [name, mobile, email ? email : null]
  );
  return rows[0];
};
