// const Joi = require('joi');

// const mobile = Joi.string()
//   .pattern(/^[6-9]\d{9}$/)
//   .required()
//   .messages({ 'string.pattern.base': 'Enter a valid 10-digit mobile number' });

// const accountType = Joi.string().valid('CANDIDATE', 'SELLER').default('CANDIDATE');

// exports.sendOtpSchema = Joi.object({
//   mobile,
//   account_type: accountType,
// });

// exports.verifyOtpSchema = Joi.object({
//   mobile,
//   account_type: accountType,
//   otp: Joi.string()
//     .pattern(/^\d{6}$/)
//     .required()
//     .messages({ 'string.pattern.base': 'OTP must be 6 digits' }),
//   name: Joi.string().trim().min(2).max(100),
//   address: Joi.string().trim().max(500).allow('', null),
//   class_type: Joi.string().valid('ONLINE', 'OFFLINE').allow('', null),
//   shop_name: Joi.string().trim().min(2).max(150).allow('', null),
//   email: Joi.string().trim().email().max(150).allow('', null),
// });




const Joi = require('joi');

const mobile = Joi.string()
  .pattern(/^[6-9]\d{9}$/)
  .required()
  .messages({ 'string.pattern.base': 'Enter a valid 10-digit mobile number' });

const accountType = Joi.string().valid("CANDIDATE", "SELLER","ADMIN").default('CANDIDATE');
const purpose = Joi.string().valid('LOGIN', 'REGISTER').default('LOGIN');
const email = Joi.string().trim().lowercase().email().max(150).allow('', null);

exports.sendOtpSchema = Joi.object({ mobile, account_type: accountType, purpose, email });

exports.verifyOtpSchema = Joi.object({
  mobile,
  account_type: accountType,
  purpose,
  otp: Joi.string().pattern(/^\d{6}$/).required().messages({
    'string.pattern.base': 'OTP must be 6 digits',
  }),
  name: Joi.string().trim().min(2).max(100),
  address: Joi.string().trim().max(500).allow('', null),
  class_type: Joi.string().valid('ONLINE', 'OFFLINE').allow('', null),
  shop_name: Joi.string().trim().min(2).max(150).allow('', null),
  email,
});