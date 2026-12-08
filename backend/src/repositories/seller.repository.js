const pool = require('../config/db');

// Safe columns only. The encrypted PAN/Aadhaar never leave the database through this query.
const PROFILE_SELECT = `
  SELECT sp.user_id, sp.shop_name, sp.approval_status, sp.profile_completed,
         (sp.pan_hash IS NOT NULL) AS has_pan, sp.pan_last4,
         (sp.aadhaar_hash IS NOT NULL) AS has_aadhaar, sp.aadhaar_last4,
         sp.cur_line1, sp.cur_line2, sp.cur_city, sp.cur_state, sp.cur_pincode, sp.cur_country,
         sp.perm_same_as_current,
         sp.perm_line1, sp.perm_line2, sp.perm_city, sp.perm_state, sp.perm_pincode, sp.perm_country,
                           u.name, u.mobile, u.email, u.name_edit_count,
         (SELECT COUNT(*)::int FROM seller_bank_accounts b
           WHERE b.seller_id = sp.user_id AND b.cheque_file IS NOT NULL) AS bank_count
    FROM seller_profiles sp
    JOIN users u ON u.id = sp.user_id`;

exports.getProfile = async (userId) => {
  const { rows } = await pool.query(`${PROFILE_SELECT} WHERE sp.user_id = $1`, [userId]);
  return rows[0];
};

// COALESCE keeps the old PAN/Aadhaar when no new value is given (they are locked once saved)
exports.saveProfile = (userId, d) =>
  pool.query(
    `UPDATE seller_profiles SET
        shop_name = $2,
        pan_encrypted = COALESCE($3, pan_encrypted),
        pan_last4 = COALESCE($4, pan_last4),
        pan_hash = COALESCE($5, pan_hash),
        aadhaar_encrypted = COALESCE($6, aadhaar_encrypted),
        aadhaar_last4 = COALESCE($7, aadhaar_last4),
        aadhaar_hash = COALESCE($8, aadhaar_hash),
        cur_line1 = $9, cur_line2 = $10, cur_city = $11, cur_state = $12,
        cur_pincode = $13, cur_country = $14,
        perm_same_as_current = $15,
        perm_line1 = $16, perm_line2 = $17, perm_city = $18, perm_state = $19,
        perm_pincode = $20, perm_country = $21,
        profile_completed = TRUE,
        profile_completed_at = COALESCE(profile_completed_at, NOW())
      WHERE user_id = $1`,
    [
      userId, d.shop_name,
      d.pan_encrypted, d.pan_last4, d.pan_hash,
      d.aadhaar_encrypted, d.aadhaar_last4, d.aadhaar_hash,
      d.cur.line1, d.cur.line2, d.cur.city, d.cur.state, d.cur.pincode, d.cur.country,
      d.same,
      d.perm.line1, d.perm.line2, d.perm.city, d.perm.state, d.perm.pincode, d.perm.country,
    ]
  );




// Atomic: only works while the name has never been edited. Returns true if the name was changed.
exports.updateName = async (userId, name) => {
  const r = await pool.query(
    `UPDATE users SET name = $2, name_edit_count = name_edit_count + 1
      WHERE id = $1 AND role = 'SELLER' AND name_edit_count < 1`,
    [userId, name]
  );
  return r.rowCount > 0;
};