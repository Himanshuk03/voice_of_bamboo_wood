// const Joi = require('joi');

// exports.applySchema = Joi.object({
//   shop_name: Joi.string().trim().min(2).max(150).required(),
//   email: Joi.string().trim().email().max(150).allow('', null),
// });

const Joi = require("joi");

const line = Joi.string().trim().min(3).max(200);
const optionalLine = Joi.string().trim().max(200).allow("", null);
const place = Joi.string().trim().min(2).max(100);
const pincode = Joi.string()
  .pattern(/^[1-9][0-9]{5}$/)
  .messages({ "string.pattern.base": "Enter a valid 6-digit pincode" });
const country = Joi.string().valid("India");

const perm = (schema) =>
  Joi.when("perm_same_as_current", {
    is: false,
    then: schema.required(),
    otherwise: Joi.any().strip(),
  });

exports.profileSchema = Joi.object({
  shop_name: Joi.string().trim().min(2).max(150).required(),
  name: Joi.string()
    .trim()
    .pattern(/^[A-Za-z][A-Za-z .]{1,99}$/)
    .messages({
      "string.pattern.base": "Name can have letters, spaces and dots only",
    }),
  pan: Joi.string()
    .trim()
    .uppercase()
    .pattern(/^[A-Z]{5}[0-9]{4}[A-Z]$/)
    .messages({
      "string.pattern.base": "Enter a valid PAN number (example: ABCDE1234F)",
    }),
  aadhaar: Joi.string()
    .pattern(/^[2-9][0-9]{11}$/)
    .messages({
      "string.pattern.base": "Enter a valid 12-digit Aadhaar number",
    }),

  cur_line1: line.required(),
  cur_line2: optionalLine,
  cur_country: country.required(),
  cur_state: place.required(),
  cur_city: place.required(),
  cur_pincode: pincode.required(),

  perm_same_as_current: Joi.boolean().required(),
    ship_from: Joi.string().valid('CURRENT', 'PERMANENT').required().messages({
    'any.required': 'Please select Shipping From (where your products will be picked up)',
    'any.only': 'Please select Shipping From (where your products will be picked up)',
  }),
  perm_line1: perm(line),
  perm_line2: Joi.when("perm_same_as_current", {
    is: false,
    then: optionalLine,
    otherwise: Joi.any().strip(),
  }),
  perm_country: perm(country),
  perm_state: perm(place),
  perm_city: perm(place),
  perm_pincode: perm(pincode),
});

const PROOF_TYPES = [
  'AADHAAR', 'VOTER_ID', 'DRIVING_LICENCE', 'PASSPORT', 'RATION_CARD',
  'UTILITY_BILL', 'BANK_STATEMENT', 'RENT_AGREEMENT', 'OTHER',
];

exports.proofSchema = Joi.object({
  type: Joi.string().valid(...PROOF_TYPES).required()
    .messages({ 'any.required': 'Select the address proof document type', 'any.only': 'Select the address proof document type' }),
  other: Joi.when('type', {
    is: 'OTHER',
    then: Joi.string().trim().min(3).max(100).required()
      .messages({ 'any.required': 'Please write the document type', 'string.empty': 'Please write the document type', 'string.min': 'Please write the document type' }),
    otherwise: Joi.any().strip(),
  }),
  keep_ids: Joi.string().allow('').default('[]'), // saved images to keep, like "[3,5]"
});