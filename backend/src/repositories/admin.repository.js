// const pool = require('../config/db');

// exports.listSellers = async () => {
//   const { rows } = await pool.query(
//     `SELECT u.id, u.name, u.mobile, u.email,
//             sp.shop_name, sp.approval_status, sp.created_at, sp.profile_completed,
//             sp.pan_last4, sp.aadhaar_last4, sp.cur_city, sp.cur_state,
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
//     // A seller can be approved only after the profile (KYC) is complete
//     const extra = status === 'APPROVED' ? 'AND profile_completed = TRUE' : '';
//     const { rows } = await client.query(
//       `UPDATE seller_profiles SET approval_status = $2 WHERE user_id = $1 ${extra} RETURNING *`,
//       [userId, status]
//     );
//     if (rows[0] && status === 'APPROVED') {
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

const SORTS = {
  sellers: { name: 'LOWER(u.name)', shop: 'LOWER(sp.shop_name)', date: 'sp.created_at', status: 'sp.approval_status' },
  candidates: { name: 'LOWER(u.name)', date: 'u.created_at' },
  demos: { name: 'LOWER(name)', date: 'created_at', status: 'status' },
  products: { name: 'LOWER(p.name)', price: 'p.price', date: 'p.created_at', stock: 'p.stock' },
  orders: { date: 'o.created_at', name: 'LOWER(o.ship_name)', amount: 'o.total_amount' },
};
exports.SORTS = SORTS;

const like = (pg) => `%${pg.search}%`;
const result = (rows) => ({ rows, total: rows[0] ? rows[0].total_count : 0 });

exports.listSellers = async (pg) => {
  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.mobile, u.email, u.is_active,
            sp.shop_name, sp.approval_status, sp.created_at, sp.profile_completed,
            sp.pan_last4, sp.aadhaar_last4, sp.cur_city, sp.cur_state,
            (SELECT COUNT(*)::int FROM products p WHERE p.seller_id = u.id AND p.is_active) AS product_count,
            COUNT(*) OVER()::int AS total_count
       FROM seller_profiles sp
       JOIN users u ON u.id = sp.user_id
      WHERE (u.name ILIKE $1 OR u.mobile ILIKE $1 OR u.email ILIKE $1 OR sp.shop_name ILIKE $1)
      ORDER BY ${pg.orderBy}, u.id DESC
      LIMIT $2 OFFSET $3`,
    [like(pg), pg.limit, pg.offset]
  );
  return result(rows);
};

// All sellers for the Approval-Requests board (kept small: newest 300)
exports.listApprovals = async () => {
  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.mobile, sp.shop_name, sp.approval_status, sp.created_at,
            sp.profile_completed, sp.cur_city, sp.cur_state
       FROM seller_profiles sp
       JOIN users u ON u.id = sp.user_id
      ORDER BY sp.created_at DESC
      LIMIT 300`
  );
  return { rows, total: rows.length };
};

exports.listCandidates = async (pg) => {
  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.mobile, u.email, u.address, u.class_type, u.created_at,
            (SELECT COUNT(*)::int FROM orders o WHERE o.candidate_id = u.id AND o.payment_status = 'PAID') AS paid_orders,
            COUNT(*) OVER()::int AS total_count
       FROM users u
      WHERE u.role = 'CANDIDATE'
        AND (u.name ILIKE $1 OR u.mobile ILIKE $1 OR u.email ILIKE $1)
      ORDER BY ${pg.orderBy}, u.id DESC
      LIMIT $2 OFFSET $3`,
    [like(pg), pg.limit, pg.offset]
  );
  return result(rows);
};

exports.listDemos = async (pg) => {
  const { rows } = await pool.query(
    `SELECT id, name, mobile, status, created_at, COUNT(*) OVER()::int AS total_count
       FROM demo_requests
      WHERE (name ILIKE $1 OR mobile ILIKE $1)
      ORDER BY ${pg.orderBy}, id DESC
      LIMIT $2 OFFSET $3`,
    [like(pg), pg.limit, pg.offset]
  );
  return result(rows);
};

exports.listProducts = async (pg) => {
  const { rows } = await pool.query(
    `SELECT p.id, p.name, p.type, p.price, p.mrp, p.stock, p.image_url, p.created_at,
            sp.shop_name, COUNT(*) OVER()::int AS total_count
       FROM products p
       JOIN seller_profiles sp ON sp.user_id = p.seller_id
      WHERE p.is_active = TRUE
        AND (p.name ILIKE $1 OR sp.shop_name ILIKE $1 OR p.type ILIKE $1)
      ORDER BY ${pg.orderBy}, p.id DESC
      LIMIT $2 OFFSET $3`,
    [like(pg), pg.limit, pg.offset]
  );
  return result(rows);
};

exports.listOrders = async (pg) => {
  const { rows } = await pool.query(
    `SELECT o.id, o.created_at, o.ship_name, o.ship_mobile, o.total_amount, o.payment_status,
            COALESCE(SUM(oi.qty), 0)::int AS total_qty,
            COALESCE(STRING_AGG(oi.product_name || ' x ' || oi.qty::text, ', ' ORDER BY oi.id), '-') AS items,
            CASE
              WHEN o.payment_status <> 'PAID' THEN o.payment_status
              WHEN BOOL_AND(oi.status = 'DELIVERED') THEN 'DELIVERED'
              WHEN BOOL_AND(oi.status = 'CANCELLED') THEN 'CANCELLED'
              ELSE 'IN PROGRESS'
            END AS order_status,
            COUNT(*) OVER()::int AS total_count
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
      WHERE (o.ship_name ILIKE $1 OR o.ship_mobile ILIKE $1 OR o.id::text ILIKE $1)
      GROUP BY o.id
      ORDER BY ${pg.orderBy}, o.id DESC
      LIMIT $2 OFFSET $3`,
    [like(pg), pg.limit, pg.offset]
  );
  return result(rows);
};

// Approve / Hold. users.is_active is kept in step with the approval, in the same transaction.
exports.setSellerStatus = async (userId, status) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `UPDATE seller_profiles SET approval_status = $2
        WHERE user_id = $1 AND (profile_completed = TRUE OR $2 <> 'APPROVED')
        RETURNING *`,
      [userId, status]
    );
    if (rows[0]) {
      await client.query(`UPDATE users SET is_active = $2 WHERE id = $1 AND role = 'SELLER'`, [
        userId,
        status === 'APPROVED',
      ]);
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