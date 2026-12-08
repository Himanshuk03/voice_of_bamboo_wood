// const Joi = require('joi');

// exports.bankSchema = Joi.object({
//   holder_name: Joi.string()
//     .trim()
//     .pattern(/^[A-Za-z][A-Za-z .]{2,99}$/)
//     .required()
//     .messages({ 'string.pattern.base': 'Enter the name exactly as per your bank documents (letters only)' }),
//   account_number: Joi.string()
//     .pattern(/^\d{9,18}$/)
//     .required()
//     .messages({ 'string.pattern.base': 'Account number must be 9 to 18 digits' }),
//   confirm_account_number: Joi.any()
//     .valid(Joi.ref('account_number'))
//     .required()
//     .messages({ 'any.only': 'Account numbers do not match' }),
//   ifsc: Joi.string()
//     .trim()
//     .uppercase()
//     .pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/)
//     .required()
//     .messages({ 'string.pattern.base': 'Enter a valid 11-character IFSC code (example: SBIN0001234)' }),
//   is_primary: Joi.boolean().default(false),
// });



const Joi = require('joi');

const holder_name = Joi.string()
  .trim()
  .pattern(/^[A-Za-z][A-Za-z .]{2,99}$/)
  .required()
  .messages({ 'string.pattern.base': 'Enter the name exactly as per your bank documents (letters only)' });

const ifsc = Joi.string()
  .trim()
  .uppercase()
  .pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/)
  .required()
  .messages({ 'string.pattern.base': 'Enter a valid 11-character IFSC code (example: SBIN0001234)' });

const account = Joi.string()
  .pattern(/^\d{9,18}$/)
  .messages({ 'string.pattern.base': 'Account number must be 9 to 18 digits' });

const mismatch = { 'any.only': 'Account numbers do not match' };

exports.bankAddSchema = Joi.object({
  holder_name,
  ifsc,
  account_number: account.required(),
  confirm_account_number: Joi.any().valid(Joi.ref('account_number')).required().messages(mismatch),
});

// On edit the account number is optional: leave it out to keep the saved one
exports.bankUpdateSchema = Joi.object({
  holder_name,
  ifsc,
  account_number: account,
  confirm_account_number: Joi.when('account_number', {
    is: Joi.exist(),
    then: Joi.any().valid(Joi.ref('account_number')).required().messages(mismatch),
    otherwise: Joi.any().strip(),
  }),
});