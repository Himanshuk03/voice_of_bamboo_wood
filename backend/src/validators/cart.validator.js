const Joi = require('joi');

const COLORS = ['Red', 'Green', 'Blue', 'Pink', 'Kesariyaa', 'Yellow', 'Maroon', 'Purple', 'Brown', 'White', 'Orange'];

// Options chosen by the candidate
const options = {
  holding_style: Joi.string().valid('LEFT', 'RIGHT').allow('', null),
  thread_option: Joi.string().valid('DEFAULT', 'NONE', 'CUSTOM').allow('', null),
  thread_color1: Joi.when('thread_option', {
    is: 'CUSTOM',
    then: Joi.string().valid(...COLORS).required().messages({ 'any.required': 'Select the first thread colour' }),
    otherwise: Joi.any().strip(),
  }),
  thread_color2: Joi.when('thread_option', {
    is: 'CUSTOM',
    then: Joi.string().valid(...COLORS).invalid(Joi.ref('thread_color1')).required()
      .messages({ 'any.required': 'Select the second thread colour', 'any.invalid': 'Select two different thread colours' }),
    otherwise: Joi.any().strip(),
  }),
  flute_type: Joi.string().valid('NATURAL_KNOT_BAMBOO', 'ARTIFICIAL_CORK').allow('', null),

  engrave_text: Joi.string().trim().max(15).pattern(/^[A-Za-z0-9 .\-']*$/).allow('', null).messages({
    'string.max': 'The engraving name can have a maximum of 15 characters',
    'string.pattern.base': "The engraving name can have letters, numbers, space, dot, hyphen and apostrophe only",
  }),
};

exports.addSchema = Joi.object({
  product_id: Joi.number().integer().positive().required(),
  quantity: Joi.number().integer().min(1).max(10).default(1),
  ...options,
});

exports.updateSchema = Joi.object({
  quantity: Joi.number().integer().min(1).max(10).required(),
});

exports.optionsSchema = Joi.object(options);