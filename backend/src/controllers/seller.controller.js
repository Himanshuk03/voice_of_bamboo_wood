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

const { discardProofs } = require('../middlewares/uploadProof');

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

exports.saveProof = async (req, res, next) => {
  try {
    const application = await sellerService.saveProof(req.user.id, req.body, req.files);
    success(res, { application }, 'Address proof saved');
  } catch (err) {
    discardProofs(req); // the new images are not needed if saving failed
    next(err);
  }
};

exports.proofFile = async (req, res, next) => {
  try {
    const file = await sellerService.proofPath(req.user.id, req.params.id);
    res.set('Cache-Control', 'private, no-store');
    res.sendFile(file, (err) => err && !res.headersSent && next(err));
  } catch (err) {
    next(err);
  }
};