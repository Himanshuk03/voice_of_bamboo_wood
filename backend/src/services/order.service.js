const AppError = require('../utils/AppError');
const repo = require('../repositories/order.repository');

exports.myOrders = (userId) => repo.listForCandidate(userId);
exports.sellerOrders = (sellerId) => repo.listForSeller(sellerId);

exports.ship = async (sellerId, itemId, { courier, tracking_number }) => {
    const row = await repo.markShipped(itemId, sellerId, courier, tracking_number);
    if (!row) throw new AppError('This order cannot be marked as shipped. It may already be shipped or delivered.', 409);
};

exports.deliver = async (sellerId, itemId) => {
    const days = Number(process.env.RETURN_DAYS) || 7;
    const row = await repo.markDelivered(itemId, sellerId, days);
    if (!row) throw new AppError('This order cannot be marked as delivered. It must be shipped first.', 409);
};