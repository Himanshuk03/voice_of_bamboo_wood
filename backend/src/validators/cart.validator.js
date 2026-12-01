const Joi = require('joi');

exports.addSchema = Joi.object({
  product_id: Joi.number().integer().positive().required(),
  quantity: Joi.number().integer().min(1).max(10).default(1),
});

exports.updateSchema = Joi.object({
  quantity: Joi.number().integer().min(1).max(10).required(),
});