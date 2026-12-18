const paymentService = require('../services/payment.service');
const { success } = require('../utils/response');

exports.createOrder = async (req, res, next) => {
    try {
        success(res, await paymentService.createOrder(req.user, req.body), 'Order created', 201);
    } catch (err) {
        next(err);
    }
};

exports.verify = async (req, res, next) => {
    try {
        success(res, await paymentService.verify(req.user, req.body), 'Payment successful');
    } catch (err) {
        next(err);
    }
};

// Called by Razorpay's servers (not by the browser)
exports.webhook = async (req, res) => {
    try {
        await paymentService.handleWebhook(req.body, req.get('X-Razorpay-Signature'));
        res.json({ ok: true });
    } catch (err) {
        console.error('Webhook error:', err.message);
        res.status(err.status || 500).json({ success: false });
    }
};

exports.failed = async (req, res, next) => {
    try {
        await paymentService.failed(req.user, req.body);
        success(res, {}, 'Noted');
    } catch (err) {
        next(err);
    }
};