const Joi = require('joi');

exports.applySchema = Joi.object({
  shop_name: Joi.string().trim().min(2).max(150).required(),
  email: Joi.string().trim().email().max(150).allow('', null),
});