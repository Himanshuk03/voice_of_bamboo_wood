// const Joi = require('joi');

// exports.demoSchema = Joi.object({
//   name: Joi.string().trim().min(2).max(100).required(),
//   mobile: Joi.string()
//     .pattern(/^[6-9]\d{9}$/)
//     .required()
//     .messages({ 'string.pattern.base': 'Enter a valid 10-digit mobile number' }),
//   email: Joi.string().trim().lowercase().email().max(150).allow("",null).optional()
// });



const Joi = require('joi');

exports.demoSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  mobile: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .required()
    .messages({ 'string.pattern.base': 'Enter a valid 10-digit mobile number' }),
  email: Joi.string().trim().lowercase().email().max(150).allow('', null),
});