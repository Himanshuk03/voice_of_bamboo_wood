const fs = require('fs');
const bankService = require('../services/bank.service');
const { success } = require('../utils/response');

const cleanup = (req) => {
  if (req.file) fs.unlink(req.file.path, () => { });
};

const wrap = (fn, message, status) => async (req, res, next) => {
  try {
    success(res, await fn(req), message, status);
  } catch (err) {
    next(err);
  }
};

exports.lookup = wrap(async (req) => ({ bank: await bankService.lookup(req.params.code) }));
exports.list = wrap((req) => bankService.list(req.user.id));
exports.setPrimary = wrap((req) => bankService.setPrimary(req.user.id, req.params.id), 'Primary account updated');
exports.remove = wrap((req) => bankService.remove(req.user.id, req.params.id), 'Bank account deleted');

exports.add = async (req, res, next) => {
  try {
    success(res, await bankService.add(req.user.id, req.user.name, req.body, req.file), 'Bank account added', 201);
  } catch (err) {
    cleanup(req); // the new image is not needed if saving failed
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    success(res, await bankService.update(req.user.id, req.user.name, req.params.id, req.body, req.file), 'Bank account updated');
  } catch (err) {
    cleanup(req);
    next(err);
  }
};

exports.cheque = async (req, res, next) => {
  try {
    const file = await bankService.chequePath(req.user.id, req.params.id);
    res.set('Cache-Control', 'private, no-store');
    res.sendFile(file, (err) => err && !res.headersSent && next(err));
  } catch (err) {
    next(err);
  }
};

exports.ifscBanks = wrap(() => bankService.ifscBanks());
exports.ifscStates = wrap((req) => bankService.ifscStates(req.query));
exports.ifscDistricts = wrap((req) => bankService.ifscDistricts(req.query));
exports.ifscBranches = wrap((req) => bankService.ifscBranches(req.query));