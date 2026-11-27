const Joi = require('joi');

const mobile = Joi.string()
  .pattern(/^[6-9]\d{9}$/)
  .required()
  .messages({ 'string.pattern.base': 'Enter a valid 10-digit mobile number' });

const email = Joi.string().trim().lowercase().email().max(150).allow("",null).optional();

exports.sendOtpSchema = Joi.object({ mobile,email });

exports.verifyOtpSchema = Joi.object({
  mobile ,
  email ,
  otp: Joi.string().pattern(/^\d{6}$/).required().messages({
    'string.pattern.base': 'OTP must be 6 digits',
  }),
  name: Joi.string().trim().min(2).max(100),
  email: Joi.string().trim().lowercase().email().max(150).allow('',null).optional(),
  address: Joi.string().trim().max(500).allow('', null),
  class_type: Joi.string().valid('ONLINE', 'OFFLINE').allow('', null),
});