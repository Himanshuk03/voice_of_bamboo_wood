const AppError = require('../utils/AppError');
const repo = require('../repositories/demo.repository');

exports.requestDemo = async ({ name, mobile, email }) => {
  const row = await repo.create({ name, mobile, email });
  if (!row) throw new AppError('Already requested, Please wait for our response', 409);
  return row;
};