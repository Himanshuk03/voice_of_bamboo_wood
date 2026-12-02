// const sellerService = require('../services/seller.service');
// const { success } = require('../utils/response');

// exports.apply = async (req, res, next) => {
//   try {
//     const application = await sellerService.apply(req.user.id, req.body);
//     success(res, { application }, 'Application submitted. Please wait for admin approval.', 201);
//   } catch (err) {
//     next(err);
//   }
// };

// exports.getApplication = async (req, res, next) => {
//   try {
//     const application = await sellerService.getApplication(req.user.id);
//     success(res, { application });
//   } catch (err) {
//     next(err);
//   }
// };




const sellerService = require('../services/seller.service');
const { success } = require('../utils/response');

exports.getApplication = async (req, res, next) => {
  try {
    const application = await sellerService.getApplication(req.user.id);
    success(res, { application });
  } catch (err) {
    next(err);
  }
};

exports.saveProfile = async (req, res, next) => {
  try {
    const application = await sellerService.saveProfile(req.user.id, req.body);
    success(res, { application }, 'Profile saved');
  } catch (err) {
    next(err);
  }
};