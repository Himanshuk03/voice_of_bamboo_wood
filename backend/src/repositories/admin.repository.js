// const pool = require('../config/db');

// exports.listSellers = async () => {
//   const { rows } = await pool.query(
//     `SELECT u.id, u.name, u.mobile, u.email, sp.shop_name, sp.approval_status, sp.created_at,
//             (SELECT COUNT(*)::int FROM products p WHERE p.seller_id = u.id AND p.is_active) AS product_count
//        FROM seller_profiles sp
//        JOIN users u ON u.id = sp.user_id
//       ORDER BY (sp.approval_status = 'PENDING') DESC, sp.created_at DESC`
//   );
//   return rows;
// };

// exports.setSellerStatus = async (userId, status) => {
//   const client = await pool.connect();
//   try {
//     await client.query('BEGIN');
//     const { rows } = await client.query(
//       'UPDATE seller_profiles SET approval_status = $2 WHERE user_id = $1 RETURNING *',
//       [userId, status]
//     );
//     if (rows[0] && status === 'APPROVED') {
//       // Only candidates are promoted so an Admin role is never overwritten
//       await client.query(`UPDATE users SET role = 'SELLER' WHERE id = $1 AND role = 'CANDIDATE'`, [userId]);
//     }
//     await client.query('COMMIT');
//     return rows[0];
//   } catch (err) {
//     await client.query('ROLLBACK');
//     throw err;
//   } finally {
//     client.release();
//   }
// };




const pool = require('../config/db');

exports.listSellers = async () => {
  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.mobile, u.email,
            sp.shop_name, sp.approval_status, sp.created_at, sp.profile_completed,
            sp.pan_last4, sp.aadhaar_last4, sp.cur_city, sp.cur_state,
            (SELECT COUNT(*)::int FROM products p WHERE p.seller_id = u.id AND p.is_active) AS product_count
       FROM seller_profiles sp
       JOIN users u ON u.id = sp.user_id
      ORDER BY (sp.approval_status = 'PENDING') DESC, sp.created_at DESC`
  );
  return rows;
};

exports.setSellerStatus = async (userId, status) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // A seller can be approved only after the profile (KYC) is complete
    const extra = status === 'APPROVED' ? 'AND profile_completed = TRUE' : '';
    const { rows } = await client.query(
      `UPDATE seller_profiles SET approval_status = $2 WHERE user_id = $1 ${extra} RETURNING *`,
      [userId, status]
    );
    if (rows[0] && status === 'APPROVED') {
      await client.query(`UPDATE users SET role = 'SELLER' WHERE id = $1 AND role = 'CANDIDATE'`, [userId]);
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