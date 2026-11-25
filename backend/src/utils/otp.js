const crypto = require('crypto');

exports.generateOtp = () => String(crypto.randomInt(100000, 1000000));

exports.hashOtp = (mobile, otp) =>
  crypto
    .createHmac('sha256', process.env.JWT_SECRET)
    .update(`${mobile}:${otp}`)
    .digest('hex');

exports.isMatch = (a, b) => {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};