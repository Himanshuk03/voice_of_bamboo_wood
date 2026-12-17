const orderService = require('../services/order.service');
const { success } = require('../utils/response');

exports.myOrders = async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');
        success(res, { orders: await orderService.myOrders(req.user.id) });
    } catch (err) {
        next(err);
    }
};

exports.sellerOrders = async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');
        success(res, { orders: await orderService.sellerOrders(req.user.id) });
    } catch (err) {
        next(err);
    }
};

exports.ship = async (req, res, next) => {
    try {
        await orderService.ship(req.user.id, req.params.id, req.body);
        success(res, {}, 'Marked as shipped');
    } catch (err) {
        next(err);
    }
};

exports.deliver = async (req, res, next) => {
    try {
        await orderService.deliver(req.user.id, req.params.id);
        success(res, {}, 'Marked as delivered');
    } catch (err) {
        next(err);
    }
};