const rateLimit = require('express-rate-limit');

const make = (limit, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

exports.otpLimiter = make(10, 'Too many OTP requests. Try again after 15 minutes.');
exports.authLimiter = make(20, 'Too many attempts. Try again after 15 minutes.');

exports.lookupLimiter = make(60, 'Too many lookups. Try again after 15 minutes.');

exports.paymentLimiter = make(40, 'Too many payment attempts. Try again after 15 minutes.');

exports.emailLimiter = make(15, 'Too many email attempts. Try again after 15 minutes.');