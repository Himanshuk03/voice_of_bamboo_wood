const bankService = require('../services/bank.service');
const { success } = require('../utils/response');

const wrap = (fn, message) => async (req, res, next) => {
  try {
    success(res, await fn(req), message);
  } catch (err) {
    next(err);
  }
};

exports.lookup = wrap(async (req) => ({ bank: await bankService.lookup(req.params.code) }));
exports.list = wrap(async (req) => ({ banks: await bankService.list(req.user.id) }));
exports.add = async (req, res, next) => {
  try {
    success(res, { banks: await bankService.add(req.user.id, req.body) }, 'Bank account added', 201);
  } catch (err) {
    next(err);
  }
};
exports.setPrimary = wrap(
  async (req) => ({ banks: await bankService.setPrimary(req.user.id, req.params.id) }),
  'Primary account updated'
);
exports.remove = wrap(
  async (req) => ({ banks: await bankService.remove(req.user.id, req.params.id) }),
  'Bank account deleted'
);