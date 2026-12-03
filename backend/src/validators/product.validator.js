const Joi = require('joi');

exports.productSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  type: Joi.string().trim().max(50).required(),
  description: Joi.string().trim().max(2000).allow('', null),
  price: Joi.number().min(1).max(1000000).precision(2).required(),
    mrp: Joi.number().min(Joi.ref('price')).max(1000000).precision(2).allow('', null)
    .messages({ 'number.min': 'MRP cannot be less than the Buy-At price' }),
  stock: Joi.number().integer().min(0).max(100000).required(),
});

exports.stockSchema = Joi.object({
  stock: Joi.number().integer().min(0).max(100000).required(),
});