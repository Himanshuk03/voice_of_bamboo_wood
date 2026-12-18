const pool = require('../config/db');
const { computeShares } = require('../utils/split');

// The cart as it will be bought, with everything needed to check it
exports.getCheckoutItems = async (userId) => {
    const { rows } = await pool.query(
        `SELECT ci.product_id, ci.quantity,
            ci.holding_style, ci.thread_option, ci.thread_color1, ci.thread_color2, ci.flute_type, ci.engrave_text,
            p.seller_id, p.name, p.price, p.stock, p.image_url, p.flute_types,
            (p.is_active AND p.approval_status = 'APPROVED') AS available
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
      WHERE ci.user_id = $1
      ORDER BY ci.id`,
        [userId]
    );
    return rows;
};

exports.createPending = async (d) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await client.query(
            `UPDATE orders SET payment_status = 'FAILED', payment_note = 'Replaced by a newer checkout'
        WHERE candidate_id = $1 AND payment_status = 'PENDING'`,
            [d.candidateId]
        );
        const o = await client.query(
            `INSERT INTO orders
         (candidate_id, total_amount, ship_name, ship_mobile, ship_email, ship_address,
          ship_line1, ship_line2, ship_city, ship_state, ship_pincode, razorpay_order_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
            [
                d.candidateId, d.total, d.name, d.mobile, d.email || null, d.address,
                d.line1, d.line2 || null, d.city, d.state, d.pincode, d.razorpayOrderId,
            ]
        );
        const orderId = o.rows[0].id;
        for (const it of d.items) {
            await client.query(
                `INSERT INTO order_items
           (order_id, product_id, seller_id, product_name, product_image, price, qty,
            holding_style, thread_option, thread_color1, thread_color2, flute_type, engrave_text)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
                [
                    orderId, it.product_id, it.seller_id, it.name, it.image_url, it.price, it.quantity,
                    it.holding_style, it.thread_option, it.thread_color1, it.thread_color2, it.flute_type, it.engrave_text,
                ]
            );
        }
        await client.query('COMMIT');
        return orderId;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

exports.findForCandidate = async (razorpayOrderId, candidateId) => {
    const { rows } = await pool.query(
        'SELECT id FROM orders WHERE razorpay_order_id = $1 AND candidate_id = $2',
        [razorpayOrderId, candidateId]
    );
    return rows[0];
};

// Marks the order PAID, reduces stock, saves the 86/14 split and clears the cart. Safe to run twice.
// Returns { status: 'OK' | 'ALREADY' | 'NOT_FOUND' | 'AMOUNT_MISMATCH' | 'OUT_OF_STOCK', order? }
exports.finalizePaid = async (razorpayOrderId, pay) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const found = await client.query('SELECT * FROM orders WHERE razorpay_order_id = $1 FOR UPDATE', [razorpayOrderId]);
        const order = found.rows[0];
        if (!order) {
            await client.query('ROLLBACK');
            return { status: 'NOT_FOUND' };
        }
        if (order.payment_status === 'PAID' || order.payment_status === 'REFUNDED') {
            await client.query('ROLLBACK');
            return { status: 'ALREADY', order };
        }
        if (Math.round(Number(order.total_amount) * 100) !== Number(pay.amount)) {
            await client.query('ROLLBACK');
            return { status: 'AMOUNT_MISMATCH', order };
        }

        const items = (await client.query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id', [order.id])).rows;
        const need = new Map();
        items.forEach((i) => need.set(String(i.product_id), (need.get(String(i.product_id)) || 0) + i.qty));

        // Lock the products in a fixed order so two payments cannot block each other
        const stocks = (
            await client.query('SELECT id, stock FROM products WHERE id = ANY($1::bigint[]) ORDER BY id FOR UPDATE', [[...need.keys()]])
        ).rows;
        if (stocks.length !== need.size || stocks.some((s) => s.stock < need.get(String(s.id)))) {
            await client.query('ROLLBACK');
            return { status: 'OUT_OF_STOCK', order };
        }
        for (const [pid, qty] of need) {
            await client.query('UPDATE products SET stock = stock - $2, updated_at = NOW() WHERE id = $1', [pid, qty]);
        }

        const feePaise = pay.fee == null ? null : Number(pay.fee);
        const taxPaise = pay.tax == null ? 0 : Number(pay.tax);
        await client.query(
            `UPDATE orders
          SET payment_status = 'PAID', razorpay_payment_id = $2, payment_method = $3,
              razorpay_fee = $4, razorpay_tax = $5, paid_at = NOW(), payment_note = NULL,
              payment_info = $6::jsonb
        WHERE id = $1`,
            [
                order.id, pay.id, pay.method || null,
                feePaise == null ? null : feePaise / 100, taxPaise / 100,
                pay.info ? JSON.stringify(pay.info) : null,
            ]
        );

        // The split is saved only when Razorpay reported its fee. Otherwise the payout step fills it later.
        if (feePaise != null) {
            const lines = items.map((i) => ({ id: i.id, paise: Math.round(Number(i.price) * 100) * i.qty }));
            for (const s of computeShares(lines, Number(pay.amount), feePaise, taxPaise)) {
                await client.query('UPDATE order_items SET seller_share = $2, platform_share = $3 WHERE id = $1', [s.id, s.seller, s.platform]);
            }
        }

        await client.query('DELETE FROM cart_items WHERE user_id = $1 AND product_id = ANY($2::bigint[])', [
            order.candidate_id,
            [...need.keys()],
        ]);
        await client.query('COMMIT');
        return { status: 'OK', order };
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

// status: 'REFUNDED' (items are cancelled) or 'FAILED' (money received, but needs manual refund)
exports.markPaymentIssue = async (orderId, paymentId, status, note) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await client.query(
            `UPDATE orders SET payment_status = $2, razorpay_payment_id = $3, payment_note = $4 WHERE id = $1`,
            [orderId, status, paymentId, note]
        );
        if (status === 'REFUNDED') {
            await client.query(`UPDATE order_items SET status = 'CANCELLED' WHERE order_id = $1`, [orderId]);
        }
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

exports.listForCandidate = async (userId) => {
    const { rows } = await pool.query(
        `SELECT o.id, o.total_amount, o.payment_status, o.payment_method, o.payment_note, o.paid_at, o.created_at,
            o.ship_name, o.ship_mobile, o.ship_address,
            o.razorpay_order_id, o.razorpay_payment_id, o.payment_info,
            json_agg(json_build_object(
              'id', oi.id, 'product_id', oi.product_id, 'name', oi.product_name, 'image', oi.product_image,
              'price', oi.price, 'qty', oi.qty, 'status', oi.status,
              'holding_style', oi.holding_style, 'thread_option', oi.thread_option,
              'thread_color1', oi.thread_color1, 'thread_color2', oi.thread_color2, 'flute_type', oi.flute_type,
              'engrave_text', oi.engrave_text,
              'tracking_courier', oi.tracking_courier, 'tracking_number', oi.tracking_number,
              'delivered_at', oi.delivered_at
            ) ORDER BY oi.id) AS items
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
      WHERE o.candidate_id = $1
        AND NOT (o.payment_status = 'FAILED' AND o.payment_note = 'Replaced by a newer checkout')
      GROUP BY o.id
      ORDER BY COALESCE(o.paid_at, o.created_at) DESC, o.id DESC
      LIMIT 100`,
        [userId]
    );
    return rows;
};

// Only PAID orders are shown to the seller. Newest first.
exports.listForSeller = async (sellerId) => {
    const { rows } = await pool.query(
        `SELECT oi.id, oi.order_id, oi.product_id, oi.product_name, oi.product_image, oi.price, oi.qty, oi.status,
            oi.holding_style, oi.thread_option, oi.thread_color1, oi.thread_color2, oi.flute_type, oi.engrave_text,
            oi.tracking_courier, oi.tracking_number, oi.shipped_at, oi.delivered_at,
            o.paid_at, o.ship_name, o.ship_mobile, o.ship_email, o.ship_address
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
      WHERE oi.seller_id = $1 AND o.payment_status = 'PAID'
      ORDER BY o.paid_at DESC, oi.id DESC
      LIMIT 200`,
        [sellerId]
    );
    return rows;
};

exports.markShipped = async (itemId, sellerId, courier, tracking) => {
    const { rows } = await pool.query(
        `UPDATE order_items oi
        SET status = 'SHIPPED', tracking_courier = $3, tracking_number = $4, shipped_at = NOW()
       FROM orders o
      WHERE oi.id = $1 AND oi.seller_id = $2 AND oi.status = 'PLACED'
        AND o.id = oi.order_id AND o.payment_status = 'PAID'
      RETURNING oi.id`,
        [itemId, sellerId, courier, tracking]
    );
    return rows[0];
};

exports.markDelivered = async (itemId, sellerId, returnDays) => {
    const { rows } = await pool.query(
        `UPDATE order_items oi
        SET status = 'DELIVERED', delivered_at = NOW(), return_until = NOW() + make_interval(days => $3::int)
       FROM orders o
      WHERE oi.id = $1 AND oi.seller_id = $2 AND oi.status = 'SHIPPED'
        AND o.id = oi.order_id AND o.payment_status = 'PAID'
      RETURNING oi.id`,
        [itemId, sellerId, returnDays]
    );
    return rows[0];
};

// Remember why an unpaid attempt stopped (window closed, payment failed...)
exports.noteFailedAttempt = (razorpayOrderId, userId, note) =>
    pool.query(
        `UPDATE orders SET payment_note = $3
      WHERE razorpay_order_id = $1 AND candidate_id = $2 AND payment_status = 'PENDING'`,
        [razorpayOrderId, userId, note]
    );