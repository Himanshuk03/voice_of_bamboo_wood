const AppError = require('../utils/AppError');
const repo = require('../repositories/admin.repository');

exports.listSellers = () => repo.listSellers();

exports.setSellerStatus = async (userId, status) => {
  const row = await repo.setSellerStatus(userId, status);
  if (!row) throw new AppError('Seller not found, or the seller has not completed the profile (KYC) yet', 400);
  return row;
};