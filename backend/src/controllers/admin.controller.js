const adminService = require('../services/admin.service');
const { success } = require('../utils/response');

exports.listSellers = async (req, res, next) => {
  try {
    const sellers = await adminService.listSellers();
    success(res, { sellers });
  } catch (err) {
    next(err);
  }
};

exports.setSellerStatus = async (req, res, next) => {
  try {
    await adminService.setSellerStatus(req.params.id, req.body.status);
    success(res, { id: req.params.id, status: req.body.status }, 'Seller status updated');
  } catch (err) {
    next(err);
  }
};