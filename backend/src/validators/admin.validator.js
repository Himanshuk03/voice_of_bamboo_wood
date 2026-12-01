const Joi = require('joi');

exports.sellerStatusSchema = Joi.object({
  status: Joi.string().valid('APPROVED', 'BLOCKED').required(),
});