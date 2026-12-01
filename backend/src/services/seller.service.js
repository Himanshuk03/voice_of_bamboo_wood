const AppError = require('../utils/AppError');
const repo = require('../repositories/seller.repository');

exports.apply = async (userId, { shop_name, email }) => {
  const profile = await repo.createApplication({ userId, shop_name, email });
  if (!profile) throw new AppError('You have already applied as a seller', 409);
  return profile;
};

exports.getApplication = async (userId) => (await repo.getProfile(userId)) || null;