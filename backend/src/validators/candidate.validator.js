const Joi = require('joi');

exports.profileSchema = Joi.object({
    name: Joi.string().trim().pattern(/^[A-Za-z][A-Za-z .]{1,99}$/).required()
        .messages({ 'string.pattern.base': 'Name can have letters, spaces and dots only' }),
    class_type: Joi.string().valid('ONLINE', 'OFFLINE').allow('', null),
    addr_line1: Joi.string().trim().min(3).max(200).required(),
    addr_line2: Joi.string().trim().max(200).allow('', null),
    addr_state: Joi.string().trim().min(2).max(100).required(),
    addr_city: Joi.string().trim().min(2).max(100).required(),
    addr_pincode: Joi.string().pattern(/^[1-9][0-9]{5}$/).required()
        .messages({ 'string.pattern.base': 'Enter a valid 6-digit pincode' }),
});

exports.emailSchema = Joi.object({
    email: Joi.string().trim().lowercase().email().max(150).required()
        .messages({ 'string.email': 'Enter a valid email address' }),
});

exports.codeSchema = Joi.object({
    code: Joi.string().pattern(/^\d{6}$/).required().messages({ 'string.pattern.base': 'The code must be 6 digits' }),
});