const fs = require('fs');
const AppError = require('../utils/AppError');

// Remove uploaded files when the data is invalid
const discard = (req) => {
  const list = [];
  if (req.file) list.push(req.file);
  if (req.files) {
    const files = Array.isArray(req.files) ? req.files : Object.values(req.files).flat();
    list.push(...files);
  }
  list.forEach((f) => fs.unlink(f.path, () => {}));
};

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    discard(req);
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