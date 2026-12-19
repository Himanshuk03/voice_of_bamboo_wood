const pool = require('../config/db');

const PROFILE = `id, name, mobile, email, email_verified, class_type,
                 addr_line1, addr_line2, addr_city, addr_state, addr_pincode, address`;

exports.getProfile = async (userId) => {
    const { rows } = await pool.query(`SELECT ${PROFILE} FROM users WHERE id = $1 AND role = 'CANDIDATE'`, [userId]);
    return rows[0];
};

exports.saveProfile = (userId, d) =>
    pool.query(
        `UPDATE users SET name = $2, class_type = $3,
            addr_line1 = $4, addr_line2 = $5, addr_city = $6, addr_state = $7, addr_pincode = $8,
            address = $9
      WHERE id = $1 AND role = 'CANDIDATE'`,
        [userId, d.name, d.class_type || null, d.line1, d.line2 || null, d.city, d.state, d.pincode, d.full]
    );

exports.emailOwnedByOther = async (email, userId) => {
    const { rows } = await pool.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND id <> $2', [email, userId]);
    return rows[0];
};

exports.lastCodeTime = async (userId) => {
    const { rows } = await pool.query('SELECT created_at FROM email_otps WHERE user_id = $1 ORDER BY id DESC LIMIT 1', [userId]);
    return rows[0] ? rows[0].created_at : null;
};

exports.saveCode = async (userId, email, hash, expiresAt) => {
    await pool.query('UPDATE email_otps SET used = TRUE WHERE user_id = $1 AND used = FALSE', [userId]);
    await pool.query('INSERT INTO email_otps (user_id, email, code_hash, expires_at) VALUES ($1, $2, $3, $4)', [
        userId, email, hash, expiresAt,
    ]);
};

exports.getActiveCode = async (userId) => {
    const { rows } = await pool.query(
        'SELECT * FROM email_otps WHERE user_id = $1 AND used = FALSE ORDER BY id DESC LIMIT 1',
        [userId]
    );
    return rows[0];
};

exports.addAttempt = (id) => pool.query('UPDATE email_otps SET attempts = attempts + 1 WHERE id = $1', [id]);
exports.markUsed = (id) => pool.query('UPDATE email_otps SET used = TRUE WHERE id = $1', [id]);

exports.setVerifiedEmail = (userId, email) =>
    pool.query('UPDATE users SET email = $2, email_verified = TRUE, email_verified_at = NOW() WHERE id = $1', [userId, email]);