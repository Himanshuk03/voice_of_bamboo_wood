// const pool = require('../config/db');

// exports.findUserByMobile = async (mobile) => {
//   const { rows } = await pool.query('SELECT * FROM users WHERE mobile = $1', [mobile]);
//   return rows[0];
// };

// exports.findUserById = async (id) => {
//   const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
//   return rows[0];
// };

// exports.createUser = async ({ name, mobile, email, address, class_type, role = 'CANDIDATE' }) => {
//   const cleanEmail = email && email.trim() ? email.trim().toLowerCase() : null;
//   const { rows } = await pool.query(
//     `INSERT INTO users (name, mobile, email, address, class_type, role)
//      VALUES ($1, $2, $3, $4, $5, $6)
//      RETURNING *`,
//     [name, mobile, cleanEmail, address || null, class_type || null, role]
//   );
//   return rows[0];
// };

// // Kept for backward compatibility with any existing code calling createCandidate
// exports.createCandidate = async ({ name, mobile, email, address, class_type }) => {
//   return exports.createUser({
//     name,
//     mobile,
//     email,
//     address,
//     class_type,
//     role: 'CANDIDATE',
//   });
// };

// // Sets email only if the user currently has no email (safe for Admin/Seller/Candidate login)
// exports.updateEmailIfEmpty = async (userId, email) => {
//   const cleanEmail = email && email.trim() ? email.trim().toLowerCase() : null;
//   if (!cleanEmail) return exports.findUserById(userId);

//   const { rows } = await pool.query(
//     `UPDATE users
//      SET email = COALESCE(email, $1)
//      WHERE id = $2
//      RETURNING *`,
//     [cleanEmail, userId]
//   );
//   return rows[0];
// };

// exports.updateUserEmail = exports.updateEmailIfEmpty;

// exports.saveOtp = async (mobile, otpHash, expiresAt) => {
//   await pool.query('UPDATE otps SET used = TRUE WHERE mobile = $1 AND used = FALSE', [mobile]);
//   await pool.query(
//     'INSERT INTO otps (mobile, otp_hash, expires_at) VALUES ($1, $2, $3)',
//     [mobile, otpHash, expiresAt]
//   );
// };

// exports.getLatestOtp = async (mobile) => {
//   const { rows } = await pool.query(
//     'SELECT * FROM otps WHERE mobile = $1 AND used = FALSE ORDER BY id DESC LIMIT 1',
//     [mobile]
//   );
//   return rows[0];
// };

// exports.getLastOtpTime = async (mobile) => {
//   const { rows } = await pool.query(
//     'SELECT created_at FROM otps WHERE mobile = $1 ORDER BY id DESC LIMIT 1',
//     [mobile]
//   );
//   return rows[0] ? rows[0].created_at : null;
// };

// exports.incrementAttempts = (id) =>
//   pool.query('UPDATE otps SET attempts = attempts + 1 WHERE id = $1', [id]);

// exports.markOtpUsed = (id) => pool.query('UPDATE otps SET used = TRUE WHERE id = $1', [id]);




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