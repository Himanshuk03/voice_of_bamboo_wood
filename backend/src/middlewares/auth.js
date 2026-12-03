const AppError = require('../utils/AppError');
const { verifyToken } = require('../utils/jwt');
const authRepo = require('../repositories/auth.repository');

module.exports = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) throw new AppError('Please login to continue', 401);
    const decoded = verifyToken(token);
    const user = await authRepo.findUserById(decoded.id);
    if (!user || (!user.is_active && user.role !== 'SELLER')) {
  throw new AppError('Account not available', 401);
}
    req.user = {
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email || null,
      mobile: user.mobile,
      avatar_url: user.avatar_url
    };
    next();
  } catch (err) {
    next(err.status ? err : new AppError('Session expired. Please login again.', 401));
  }
};