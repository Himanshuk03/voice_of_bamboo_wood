// const AppError = require('../utils/AppError');

// module.exports = (schema) => (req, res, next) => {
//   const { error, value } = schema.validate(req.body || {}, {
//     abortEarly: false,
//     stripUnknown: true,
//   });
//   if (error) {
//     return next(new AppError(error.details.map((d) => d.message).join(', '), 400));
//   }
//   req.body = value;
//   next();
// };




const fs = require('fs');
const AppError = require('../utils/AppError');

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    return next(new AppError(error.details.map((d) => d.message).join(', '), 400));
  }
  req.body = value;
  next();
};

validate.validateId = (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return next(new AppError('Invalid id', 400));
  next();
};

module.exports = validate;