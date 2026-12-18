const Joi = require('joi');

exports.checkoutSchema = Joi.object({
    ship_name: Joi.string()
        .trim()
        .pattern(/^[A-Za-z][A-Za-z .]{1,99}$/)
        .required()
        .messages({ 'string.pattern.base': 'Name can have letters, spaces and dots only' }),
    ship_email: Joi.string().trim().lowercase().email().max(150).allow('', null),
    ship_line1: Joi.string().trim().min(3).max(200).required(),
    ship_line2: Joi.string().trim().max(200).allow('', null),
    ship_state: Joi.string().trim().min(2).max(100).required(),
    ship_city: Joi.string().trim().min(2).max(100).required(),
    ship_pincode: Joi.string()
        .pattern(/^[1-9][0-9]{5}$/)
        .required()
        .messages({ 'string.pattern.base': 'Enter a valid 6-digit pincode' }),
});

exports.verifySchema = Joi.object({
    razorpay_order_id: Joi.string().pattern(/^order_[A-Za-z0-9]+$/).required(),
    razorpay_payment_id: Joi.string().pattern(/^pay_[A-Za-z0-9]+$/).required(),
    razorpay_signature: Joi.string().pattern(/^[a-f0-9]{64}$/).required(),
});

exports.shipSchema = Joi.object({
    courier: Joi.string().trim().min(2).max(60).required()
        .messages({ 'string.empty': 'Enter the courier name', 'any.required': 'Enter the courier name' }),
    tracking_number: Joi.string().trim().min(3).max(60).pattern(/^[A-Za-z0-9\-/ ]+$/).required()
        .messages({
            'string.empty': 'Enter the tracking number',
            'any.required': 'Enter the tracking number',
            'string.pattern.base': 'Tracking number can have letters, digits, spaces, - and / only',
        }),
});

exports.failedSchema = Joi.object({
    razorpay_order_id: Joi.string().pattern(/^order_[A-Za-z0-9]+$/).required(),
    reason: Joi.string().trim().max(200).allow('').default(''),
});