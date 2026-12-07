const pool = require('../config/db');

exports.findUserByMobile = async (mobile) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE mobile = $1', [mobile]);
  return rows[0];
};

exports.findUserById = async (id) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0];
};

exports.findUserByEmail = async (email) => {
  const { rows } = await pool.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email]);
  return rows[0];
};

exports.createCandidate = async ({ name, mobile, email, address, class_type }) => {
  const { rows } = await pool.query(
    `INSERT INTO users (name, mobile, email, address, class_type, role)
     VALUES ($1, $2, $3, $4, $5, 'CANDIDATE') RETURNING *`,
    [name, mobile, email || null, address || null, class_type || null]
  );
  return rows[0];
};

// Creates the user (role SELLER) and pending seller profile atomically
exports.createSeller = async ({ name, mobile, email, address, shop_name }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
        const { rows } = await client.query(
      `INSERT INTO users (name, mobile, email, address, role, is_active)
       VALUES ($1, $2, $3, $4, 'SELLER', FALSE) RETURNING *`,
      [name, mobile, email || null, address || null]
    );
    await client.query(
      `INSERT INTO seller_profiles (user_id, shop_name) VALUES ($1, $2)`,
      [rows[0].id, shop_name]
    );
    await client.query('COMMIT');
    return rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

exports.saveOtp = async (mobile, otpHash, expiresAt) => {
  await pool.query('UPDATE otps SET used = TRUE WHERE mobile = $1 AND used = FALSE', [mobile]);
  await pool.query(
    'INSERT INTO otps (mobile, otp_hash, expires_at) VALUES ($1, $2, $3)',
    [mobile, otpHash, expiresAt]
  );
};

exports.getLatestOtp = async (mobile) => {
  const { rows } = await pool.query(
    'SELECT * FROM otps WHERE mobile = $1 AND used = FALSE ORDER BY id DESC LIMIT 1',
    [mobile]
  );
  return rows[0];
};

exports.getLastOtpTime = async (mobile) => {
  const { rows } = await pool.query(
    'SELECT created_at FROM otps WHERE mobile = $1 ORDER BY id DESC LIMIT 1',
    [mobile]
  );
  return rows[0] ? rows[0].created_at : null;
};

exports.incrementAttempts = (id) =>
  pool.query('UPDATE otps SET attempts = attempts + 1 WHERE id = $1', [id]);

exports.markOtpUsed = (id) => pool.query('UPDATE otps SET used = TRUE WHERE id = $1', [id]);

exports.findDemoByMobile = async (mobile) => {
  const { rows } = await pool.query('SELECT id FROM demo_requests WHERE mobile = $1', [mobile]);
  return rows[0];
};

// Merge a demo request into the candidate account that has the same mobile
exports.linkDemoToUser = async (userId) => {
  // fill the account email from the demo email, only if empty and not used by anyone else
  await pool.query(
    `UPDATE users u SET email = d.email
       FROM demo_requests d
      WHERE u.id = $1 AND d.mobile = u.mobile AND u.email IS NULL AND d.email IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM users x WHERE LOWER(x.email) = LOWER(d.email))`,
    [userId]
  );
  await pool.query(
    `UPDATE demo_requests d SET user_id = u.id, email = COALESCE(d.email, u.email)
       FROM users u WHERE u.id = $1 AND d.mobile = u.mobile`,
    [userId]
  );
};