const Joi = require('joi');

const TYPES = ['NATURAL_KNOT_BAMBOO', 'ARTIFICIAL_CORK'];

exports.productSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  type: Joi.string().trim().max(50).required(),
  description: Joi.string().trim().max(2000).allow('', null),
  price: Joi.number().min(1).max(1000000).precision(2).required(),
  mrp: Joi.number().min(Joi.ref('price')).max(1000000).precision(2).allow('', null)
    .messages({ 'number.min': 'MRP cannot be less than the Buy-At price' }),
  stock: Joi.number().integer().min(0).max(100000).required(),

  // sent as text like "NATURAL_KNOT_BAMBOO,ARTIFICIAL_CORK"; becomes an array
  flute_types: Joi.string()
    .required()
    .custom((value, helpers) => {
      const list = value.split(',').filter(Boolean);
      if (!list.length || list.length > 2 || new Set(list).size !== list.length || !list.every((t) => TYPES.includes(t))) {
        return helpers.error('any.invalid');
      }
      return list;
    })
    .messages({
      'any.required': 'Select at least one flute type',
      'string.empty': 'Select at least one flute type',
      'any.invalid': 'Select at least one valid flute type',
    }),

  keep_image_ids: Joi.string().allow('').default('[]'),
  remove_model: Joi.boolean().default(false),
});

exports.stockSchema = Joi.object({
  stock: Joi.number().integer().min(0).max(100000).required(),
});