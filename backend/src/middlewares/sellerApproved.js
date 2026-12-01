const AppError = require('../utils/AppError');
const sellerRepo = require('../repositories/seller.repository');

module.exports = async (req, res, next) => {
  try {
    const profile = await sellerRepo.getProfile(req.user.id);
    if (!profile || profile.approval_status !== 'APPROVED') {
      throw new AppError('Your seller account is not approved', 403);
    }
    next();
  } catch (err) {
    next(err);
  }
};