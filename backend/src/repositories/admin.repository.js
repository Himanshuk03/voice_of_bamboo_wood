const pool = require("../config/db");
const { IMAGES_SQL } = require('./product.repository');

const SORTS = {
  sellers: {
    name: "LOWER(u.name)",
    shop: "LOWER(sp.shop_name)",
    date: "sp.created_at",
    status: "sp.approval_status",
  },
  candidates: { name: "LOWER(u.name)", date: "u.created_at" },
  demos: { name: "LOWER(name)", date: "created_at", status: "status" },
  products: {
    name: "LOWER(p.name)",
    price: "p.price",
    date: "p.created_at",
    stock: "p.stock",
  },
  orders: {
    date: "o.created_at",
    name: "LOWER(o.ship_name)",
    amount: "(oi.price * oi.qty)",
  },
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
            (SELECT COUNT(*)::int FROM seller_bank_accounts b WHERE b.seller_id = u.id AND b.cheque_file IS NOT NULL) AS bank_count,
                        sp.ship_from, sp.addr_proof_type, sp.addr_proof_other,
            (SELECT COUNT(*)::int FROM seller_address_proofs a WHERE a.seller_id = u.id) AS proof_count,
            COALESCE((SELECT json_agg(a.id ORDER BY a.position, a.id)
                        FROM seller_address_proofs a WHERE a.seller_id = u.id), '[]'::json) AS proof_ids,
            COALESCE((
              SELECT json_agg(json_build_object(
                       'id', b.id, 'bank_name', b.bank_name, 'branch_name', b.branch_name,
                       'ifsc', b.ifsc, 'holder_name', b.holder_name,
                                              'account_last4', b.account_last4, 'is_primary', b.is_primary,
                       'has_cheque', (b.cheque_file IS NOT NULL)
                     ) ORDER BY b.is_primary DESC, b.id)
                FROM seller_bank_accounts b WHERE b.seller_id = u.id
            ), '[]'::json) AS bank_accounts,
            COUNT(*) OVER()::int AS total_count
       FROM seller_profiles sp
       JOIN users u ON u.id = sp.user_id
      WHERE (u.name ILIKE $1 OR u.mobile ILIKE $1 OR u.email ILIKE $1 OR sp.shop_name ILIKE $1)
      ORDER BY ${pg.orderBy}, u.id DESC
      LIMIT $2 OFFSET $3`,
    [like(pg), pg.limit, pg.offset],
  );
  return result(rows);
};

exports.listApprovals = async () => {
  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.mobile, sp.shop_name, sp.approval_status, sp.created_at,
            sp.profile_completed, sp.cur_city, sp.cur_state,
                        (SELECT COUNT(*)::int FROM seller_bank_accounts b WHERE b.seller_id = u.id AND b.cheque_file IS NOT NULL) AS bank_count,
            (SELECT COUNT(*)::int FROM seller_address_proofs a WHERE a.seller_id = u.id) AS proof_count
       FROM seller_profiles sp
       JOIN users u ON u.id = sp.user_id
      ORDER BY sp.created_at DESC
      LIMIT 300`,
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
    [like(pg), pg.limit, pg.offset],
  );
  return result(rows);
};

exports.listDemos = async (pg) => {
  const { rows } = await pool.query(
    `SELECT id, name, mobile, email, status, contacted_at, created_at, COUNT(*) OVER()::int AS total_count
       FROM demo_requests
      WHERE (name ILIKE $1 OR mobile ILIKE $1)
      ORDER BY ${pg.orderBy}, id DESC
      LIMIT $2 OFFSET $3`,
    [like(pg), pg.limit, pg.offset],
  );
  return result(rows);
};

exports.listProducts = async (pg) => {
  const { rows } = await pool.query(
    `SELECT p.id, p.name, p.type, p.price, p.mrp, p.stock, p.image_url, p.model_url, p.created_at,
            p.flute_types, p.approval_status,
            sp.shop_name, ${IMAGES_SQL}, COUNT(*) OVER()::int AS total_count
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
        `SELECT oi.id, o.id AS order_id, o.created_at, o.payment_status, o.payment_method,
            o.total_amount, o.paid_at, o.payment_note, o.razorpay_order_id, o.razorpay_payment_id,
            o.razorpay_fee, o.razorpay_tax, o.payment_info,
            o.ship_name AS candidate_name, o.ship_mobile AS candidate_mobile, o.ship_address AS candidate_address,
            oi.product_id, oi.product_name, oi.product_image, oi.price, oi.qty, (oi.price * oi.qty) AS line_amount,
            oi.status AS item_status, oi.engrave_text, oi.holding_style, oi.thread_option, oi.thread_color1, oi.thread_color2, oi.flute_type,
            oi.tracking_courier, oi.tracking_number, oi.shipped_at, oi.seller_share, oi.platform_share,
            sp.shop_name, su.name AS seller_name, su.mobile AS seller_mobile,
            CONCAT_WS(', ',
              CASE WHEN sp.ship_from = 'PERMANENT' THEN sp.perm_line1 ELSE sp.cur_line1 END,
              CASE WHEN sp.ship_from = 'PERMANENT' THEN sp.perm_line2 ELSE sp.cur_line2 END,
              CASE WHEN sp.ship_from = 'PERMANENT' THEN sp.perm_city ELSE sp.cur_city END,
              CASE WHEN sp.ship_from = 'PERMANENT' THEN sp.perm_state ELSE sp.cur_state END,
              CASE WHEN sp.ship_from = 'PERMANENT' THEN sp.perm_pincode ELSE sp.cur_pincode END
            ) AS seller_address,
            COUNT(*) OVER()::int AS total_count
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN users su ON su.id = oi.seller_id
       LEFT JOIN seller_profiles sp ON sp.user_id = oi.seller_id
      WHERE (o.ship_name ILIKE $1 OR o.ship_mobile ILIKE $1 OR o.id::text ILIKE $1 OR oi.product_name ILIKE $1)
      ORDER BY ${pg.orderBy}, oi.id DESC
      LIMIT $2 OFFSET $3`,
    [like(pg), pg.limit, pg.offset],
  );
  return result(rows);
};

// Approve needs: KYC complete AND at least one primary bank account.
exports.setSellerStatus = async (userId, status) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `UPDATE seller_profiles SET approval_status = $2
        WHERE user_id = $1
          AND ($2 <> 'APPROVED'
               OR (profile_completed = TRUE
                   AND EXISTS (SELECT 1 FROM seller_bank_accounts b
                                                      WHERE b.seller_id = $1 AND b.is_primary AND b.cheque_file IS NOT NULL)
                   AND EXISTS (SELECT 1 FROM seller_address_proofs a WHERE a.seller_id = $1)))
        RETURNING *`,
      [userId, status],
    );
    if (rows[0]) {
      await client.query(
        `UPDATE users SET is_active = $2 WHERE id = $1 AND role = 'SELLER'`,
        [userId, status === "APPROVED"],
      );
    }
    await client.query("COMMIT");
    return rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

exports.setDemoStatus = async (id, status) => {
  const { rows } = await pool.query(
    `UPDATE demo_requests
        SET status = $2::varchar, contacted_at = CASE WHEN $2::varchar = 'CONTACTED' THEN NOW() ELSE NULL END
      WHERE id = $1 RETURNING id, status`,
    [id, status],
  );
  return rows[0];
};

// Returns 'OK', 'NOT_FOUND' or 'HAS_ORDERS'
exports.deleteSeller = async (userId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const found = await client.query(
      `SELECT id FROM users WHERE id = $1 AND role = 'SELLER'`,
      [userId],
    );
    if (!found.rows[0]) {
      await client.query("ROLLBACK");
      return "NOT_FOUND";
    }
    const orders = await client.query(
      "SELECT 1 FROM order_items WHERE seller_id = $1 LIMIT 1",
      [userId],
    );
    if (orders.rows[0]) {
      await client.query("ROLLBACK");
      return "HAS_ORDERS";
    }
    await client.query("DELETE FROM products WHERE seller_id = $1", [userId]); // cart rows go with them
    await client.query(`DELETE FROM users WHERE id = $1 AND role = 'SELLER'`, [
      userId,
    ]); // profile goes too
    await client.query("COMMIT");
    return "OK";
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

exports.listProductApprovals = async () => {
  const { rows } = await pool.query(
    `SELECT p.id, p.name, p.type, p.price, p.mrp, p.stock, p.image_url, p.model_url, p.created_at, p.updated_at,
            p.flute_types, p.approval_status,
            sp.shop_name, u.name AS seller_name, u.mobile AS seller_mobile, ${IMAGES_SQL}
       FROM products p
       JOIN seller_profiles sp ON sp.user_id = p.seller_id
       JOIN users u ON u.id = p.seller_id
      WHERE p.is_active = TRUE
      ORDER BY p.updated_at DESC
      LIMIT 300`
  );
  return { rows, total: rows.length };
};

exports.setProductStatus = async (id, status) => {
  const { rows } = await pool.query(
    'UPDATE products SET approval_status = $2 WHERE id = $1 AND is_active = TRUE RETURNING id',
    [id, status]
  );
  return rows[0];
};