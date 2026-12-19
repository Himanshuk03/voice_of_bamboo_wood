const crypto = require('crypto');
const AppError = require('../utils/AppError');
const razorpay = require('../config/razorpay');
const repo = require('../repositories/order.repository');
const { isComplete } = require('./cart.service');
const { isValidLocation } = require('../utils/locations');

const candidateRepo = require('../repositories/candidate.repository');

const safeEqual = (a, b) => {
    const x = Buffer.from(String(a));
    const y = Buffer.from(String(b));
    return x.length === y.length && crypto.timingSafeEqual(x, y);
};

const sign = (secret, text) => crypto.createHmac('sha256', secret).update(text).digest('hex');

// Step 1: check the cart on the server, then create the Razorpay order
exports.createOrder = async (user, body) => {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        throw new AppError('Payments are not set up yet. Please contact support.', 503);
    }

    const profile = await candidateRepo.getProfile(user.id);
    if (!profile || !profile.email || !profile.email_verified) {
        throw new AppError('Please add and verify your email in My Profile before buying.', 400);
    }

    const items = await repo.getCheckoutItems(user.id);
    if (!items.length) throw new AppError('Your cart is empty.', 400);

    for (const it of items) {
        if (!it.available) throw new AppError(`"${it.name}" is no longer available. Please remove it from your cart.`, 400);
        if (it.stock < 1) throw new AppError(`"${it.name}" is out of stock. Please remove it from your cart.`, 400);
        if (it.quantity > it.stock) {
            throw new AppError(`Only ${it.stock} of "${it.name}" left. Please reduce the quantity in your cart.`, 400);
        }
        if (!isComplete(it, it.flute_types)) {
            throw new AppError(`Please select the holding style, thread colour and flute type for "${it.name}" in your cart.`, 400);
        }
    }
    if (!isValidLocation(body.ship_state, body.ship_city)) {
        throw new AppError('Please select a valid state and city for the delivery address.', 400);
    }

    // The price always comes from the database, never from the browser
    const totalPaise = items.reduce((sum, it) => sum + Math.round(Number(it.price) * 100) * it.quantity, 0);
    if (totalPaise < 100) throw new AppError('The order amount is too low.', 400);

    let rzp;
    try {
        rzp = await razorpay.orders.create({
            amount: totalPaise,
            currency: 'INR',
            receipt: `bw_${user.id}_${Date.now()}`.slice(0, 40),
            notes: { candidate_id: String(user.id) },
        });
    } catch (err) {
        console.error('Razorpay order error:', err && (err.error || err.message || err));
        throw new AppError('Could not start the payment. Please try again in a moment.', 502);
    }

    const address = [body.ship_line1, body.ship_line2, body.ship_city, body.ship_state, body.ship_pincode]
        .filter(Boolean)
        .join(', ');

    const orderId = await repo.createPending({
        candidateId: user.id,
        total: (totalPaise / 100).toFixed(2),
        name: body.ship_name,
        mobile: user.mobile, // always the logged-in account's mobile
        email: profile.email,
        address,
        line1: body.ship_line1,
        line2: body.ship_line2,
        city: body.ship_city,
        state: body.ship_state,
        pincode: body.ship_pincode,
        razorpayOrderId: rzp.id,
        items,
    });

    return {
        order_id: orderId,
        razorpay_order_id: rzp.id,
        amount: totalPaise,
        currency: 'INR',
        key_id: process.env.RAZORPAY_KEY_ID, // the public key only
    };
};

// If the last flute was sold while the candidate was paying, give the money back
const refundOutOfStock = async (order, pay) => {
    try {
        await razorpay.payments.refund(pay.id, { amount: pay.amount, notes: { reason: 'Out of stock during payment' } });
        await repo.markPaymentIssue(order.id, pay.id, 'REFUNDED', 'Refunded: a flute went out of stock while paying');
    } catch (err) {
        console.error('REFUND FAILED for payment', pay.id, err && (err.error || err.message || err));
        await repo.markPaymentIssue(order.id, pay.id, 'FAILED', `Money received but refund failed. Refund payment ${pay.id} manually.`);
    }
};

// A safe summary of how the candidate paid (no full card numbers are ever received)
const infoOf = (pay) => ({
    method: pay.method || null,
    vpa: pay.vpa || null,
    bank: pay.bank || null,
    wallet: pay.wallet || null,
    card_network: (pay.card && pay.card.network) || null,
    card_last4: (pay.card && pay.card.last4) || null,
    card_type: (pay.card && pay.card.type) || null,
    email: pay.email || null,
    contact: pay.contact || null,
    razorpay_created_at: pay.created_at || null,
});

// Shared by the browser confirmation and the webhook
const complete = async (pay) => {
    const result = await repo.finalizePaid(pay.order_id, {
        id: pay.id, amount: pay.amount, fee: pay.fee, tax: pay.tax, method: pay.method, info: infoOf(pay),
    });
    if (result.status === 'OUT_OF_STOCK') await refundOutOfStock(result.order, pay);
    if (result.status === 'AMOUNT_MISMATCH') console.error('Amount mismatch for order', pay.order_id);
    return result;
};

// Step 2: the browser reports a payment. We do not trust it. We check it ourselves.
exports.verify = async (user, b) => {
    const order = await repo.findForCandidate(b.razorpay_order_id, user.id);
    if (!order) throw new AppError('Order not found.', 404);

    const expected = sign(process.env.RAZORPAY_KEY_SECRET, `${b.razorpay_order_id}|${b.razorpay_payment_id}`);
    if (!safeEqual(expected, b.razorpay_signature)) {
        throw new AppError(
            `Payment verification failed. If money was deducted, please contact support with your payment reference ${b.razorpay_payment_id}.`,
            400
        );
    }

    let pay;
    try {
        pay = await razorpay.payments.fetch(b.razorpay_payment_id);
        if (pay.status === 'authorized') pay = await razorpay.payments.capture(b.razorpay_payment_id, pay.amount, 'INR');
    } catch (err) {
        console.error('Razorpay fetch error:', err && (err.error || err.message || err));
        throw new AppError('Could not confirm the payment with Razorpay yet. Please check My Orders in a minute.', 502);
    }
    if (pay.order_id !== b.razorpay_order_id || pay.status !== 'captured') {
        throw new AppError('The payment is not completed. If money was deducted, it will be confirmed automatically.', 400);
    }

    const result = await complete(pay);
    if (result.status === 'OUT_OF_STOCK') {
        throw new AppError(
            'Sorry, a flute went out of stock while you were paying. Your payment has been refunded. It reaches your account in 5 to 7 working days.',
            409
        );
    }
    if (result.status === 'AMOUNT_MISMATCH') {
        throw new AppError('The paid amount does not match the order. Please contact support.', 400);
    }
    return { order_id: order.id };
};

// Backup path: Razorpay calls our server, even if the browser closed
exports.handleWebhook = async (rawBody, signature) => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) throw new AppError('Webhook is not configured', 503);
    if (!Buffer.isBuffer(rawBody)) throw new AppError('Invalid request', 400);
    if (!signature || !safeEqual(sign(secret, rawBody), signature)) throw new AppError('Invalid signature', 400);

    const evt = JSON.parse(rawBody.toString('utf8'));
    if (evt.event === 'payment.captured' || evt.event === 'order.paid') {
        const pay = evt.payload && evt.payload.payment && evt.payload.payment.entity;
        if (pay && pay.status === 'captured' && pay.order_id) await complete(pay);
    }
};

// The browser reports that the payment window was closed or the payment failed
exports.failed = async (user, b) => {
    await repo.noteFailedAttempt(b.razorpay_order_id, user.id, b.reason || 'Payment was not completed');
};