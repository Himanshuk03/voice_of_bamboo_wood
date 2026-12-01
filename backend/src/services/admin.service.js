const AppError = require('../utils/AppError');
const repo = require('../repositories/admin.repository');

exports.listSellers = () => repo.listSellers();

exports.setSellerStatus = async (userId, status) => {
  const row = await repo.setSellerStatus(userId, status);
  if (!row) throw new AppError('Seller application not found', 404);
  return row;
};