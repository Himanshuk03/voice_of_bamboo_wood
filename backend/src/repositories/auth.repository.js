const pool = require('../config/db');

exports.findUserByMobile = async (mobile) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE mobile = $1', [mobile]);
  return rows[0];
};

exports.findUserById = async (id) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0];
};

exports.createCandidate = async ({ name, mobile, address, class_type }) => {
  const { rows } = await pool.query(
    `INSERT INTO users (name, mobile, address, class_type, role)
     VALUES ($1, $2, $3, $4, 'CANDIDATE') RETURNING *`,
    [name, mobile, address || null, class_type || null]
  );
  return rows[0];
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