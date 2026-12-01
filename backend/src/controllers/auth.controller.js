// const authService = require('../services/auth.service');
// const { success } = require('../utils/response');
// const { cookieOptions } = require('../utils/jwt');

// exports.sendOtp = async (req, res, next) => {
//   try {
//     const data = await authService.sendOtp(req.body);
//     success(res, data, 'OTP sent successfully');
//   } catch (err) {
//     next(err);
//   }
// };

// exports.verifyOtp = async (req, res, next) => {
//   try {
//     const { user, token } = await authService.verifyOtp(req.body);
//     res.cookie('token', token, cookieOptions());
//     success(res, { user }, 'Login successful');
//   } catch (err) {
//     next(err);
//   }
// };

// exports.me = (req, res) => success(res, { user: req.user });

// exports.logout = (req, res) => {
//   res.clearCookie('token', {
//     httpOnly: true,
//     sameSite: 'lax',
//     secure: process.env.NODE_ENV === 'production',
//   });
//   success(res, {}, 'Logged out');
// };




const authService = require('../services/auth.service');
const { success } = require('../utils/response');
const { cookieOptions } = require('../utils/jwt');

exports.sendOtp = async (req, res, next) => {
  try {
    const data = await authService.sendOtp(req.body.mobile, req.body.account_type);
    success(res, data, 'OTP sent successfully');
  } catch (err) {
    next(err);
  }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const { user, token } = await authService.verifyOtp(req.body);
    res.cookie('token', token, cookieOptions());
    success(res, { user }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

exports.me = (req, res) => success(res, { user: req.user });

exports.logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  success(res, {}, 'Logged out');
};