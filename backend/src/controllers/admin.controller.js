const adminService = require('../services/admin.service');
const { success } = require('../utils/response');

const handler = (fn) => async (req, res, next) => {
  try {
    success(res, await fn(req.query));
  } catch (err) {
    next(err);
  }
};

exports.listSellers = handler(adminService.listSellers);
exports.listCandidates = handler(adminService.listCandidates);
exports.listDemos = handler(adminService.listDemos);
exports.listProducts = handler(adminService.listProducts);
exports.listOrders = handler(adminService.listOrders);
exports.listApprovals = handler(adminService.listApprovals);

exports.setSellerStatus = async (req, res, next) => {
  try {
    await adminService.setSellerStatus(req.params.id, req.body.status);
    success(res, { id: req.params.id, status: req.body.status }, 'Seller status updated');
  } catch (err) {
    next(err);
  }
};

exports.setDemoStatus = async (req, res, next) => {
  try {
    await adminService.setDemoStatus(req.params.id, req.body.status);
    success(res, { id: req.params.id, status: req.body.status }, 'Demo status updated');
  } catch (err) {
    next(err);
  }
};

exports.deleteSeller = async (req, res, next) => {
  try {
    await adminService.deleteSeller(req.params.id);
    success(res, { id: req.params.id }, 'Seller deleted');
  } catch (err) {
    next(err);
  }
};

exports.revealBank = async (req, res, next) => {
  try {
    const data = await adminService.revealBank(req.user.id, req.params.id, req.params.bankId);
    res.set('Cache-Control', 'no-store'); // never cache a full account number
    success(res, data);
  } catch (err) {
    next(err);
  }
};

exports.cheque = async (req, res, next) => {
  try {
    const file = await adminService.chequePath(req.params.id, req.params.bankId);
    res.set('Cache-Control', 'private, no-store');
    res.sendFile(file, (err) => err && !res.headersSent && next(err));
  } catch (err) {
    next(err);
  }
};

exports.listProductApprovals = handler(adminService.listProductApprovals);

exports.setProductStatus = async (req, res, next) => {
  try {
    await adminService.setProductStatus(req.params.id, req.body.status);
    success(res, { id: req.params.id, status: req.body.status }, 'Product status updated');
  } catch (err) {
    next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    success(res, await adminService.getProduct(req.params.id));
  } catch (err) {
    next(err);
  }
};

exports.proofFile = async (req, res, next) => {
  try {
    const file = await adminService.proofPath(req.params.id, req.params.fileId);
    res.set('Cache-Control', 'private, no-store');
    res.sendFile(file, (err) => err && !res.headersSent && next(err));
  } catch (err) {
    next(err);
  }
};