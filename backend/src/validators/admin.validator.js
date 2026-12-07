const Joi = require('joi');

exports.sellerStatusSchema = Joi.object({
  status: Joi.string().valid('APPROVED', 'BLOCKED').required(),
});

exports.demoStatusSchema = Joi.object({
  status: Joi.string().valid('NEW', 'CONTACTED').required(),
});