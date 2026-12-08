// const router = require('express').Router();
// const authenticate = require('../middlewares/auth');
// const allowRoles = require('../middlewares/role');
// const sellerApproved = require('../middlewares/sellerApproved');
// const validate = require('../middlewares/validate');
// const { uploadProductImage } = require('../middlewares/upload');
// const { profileSchema } = require('../validators/seller.validator');
// const { productSchema, stockSchema } = require('../validators/product.validator');
// const sellerCtrl = require('../controllers/seller.controller');
// const productCtrl = require('../controllers/product.controller');

// const { validateId } = validate;
// const sellerOnly = [authenticate, allowRoles('SELLER'), sellerApproved];

// // Profile and KYC (any seller, even before approval)
// router.get('/application', authenticate, allowRoles('SELLER'), sellerCtrl.getApplication);
// router.put('/profile', authenticate, allowRoles('SELLER'), validate(profileSchema), sellerCtrl.saveProfile);

// // Products (approved sellers only)
// router.get('/products', authenticate, allowRoles('SELLER'), productCtrl.listMine);
// router.post('/products', ...sellerOnly, uploadProductImage, validate(productSchema), productCtrl.create);
// router.put('/products/:id', ...sellerOnly, validateId, uploadProductImage, validate(productSchema), productCtrl.update);
// router.patch('/products/:id/stock', ...sellerOnly, validateId, validate(stockSchema), productCtrl.updateStock);
// router.delete('/products/:id', ...sellerOnly, validateId, productCtrl.remove);

// module.exports = router;



const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const allowRoles = require('../middlewares/role');
const sellerApproved = require('../middlewares/sellerApproved');
const validate = require('../middlewares/validate');
const { uploadProductImage } = require('../middlewares/upload');
const { lookupLimiter } = require('../middlewares/rateLimiter');
const { profileSchema } = require('../validators/seller.validator');
const { productSchema, stockSchema } = require('../validators/product.validator');
const { bankAddSchema, bankUpdateSchema } = require('../validators/bank.validator');
const { uploadCheque } = require('../middlewares/uploadCheque');
const sellerCtrl = require('../controllers/seller.controller');
const productCtrl = require('../controllers/product.controller');
const bankCtrl = require('../controllers/bank.controller');

const { validateId } = validate;
const anySeller = [authenticate, allowRoles('SELLER')];
const sellerOnly = [authenticate, allowRoles('SELLER'), sellerApproved];

// Profile, KYC and bank accounts (any seller, even before approval)
router.get('/application', ...anySeller, sellerCtrl.getApplication);
router.put('/profile', ...anySeller, validate(profileSchema), sellerCtrl.saveProfile);

router.get('/ifsc/:code', ...anySeller, lookupLimiter, bankCtrl.lookup);
router.get('/banks', ...anySeller, bankCtrl.list);

router.post('/banks', ...anySeller, ...uploadCheque, validate(bankAddSchema), bankCtrl.add);
router.put('/banks/:id', ...anySeller, validateId, ...uploadCheque, validate(bankUpdateSchema), bankCtrl.update);
router.get('/banks/:id/cheque', ...anySeller, validateId, bankCtrl.cheque);

router.patch('/banks/:id/primary', ...anySeller, validateId, bankCtrl.setPrimary);
router.delete('/banks/:id', ...anySeller, validateId, bankCtrl.remove);

// Products: any seller can view; add/edit/stock/delete need APPROVED
router.get('/products', ...anySeller, productCtrl.listMine);
router.post('/products', ...sellerOnly, uploadProductImage, validate(productSchema), productCtrl.create);
router.put('/products/:id', ...sellerOnly, validateId, uploadProductImage, validate(productSchema), productCtrl.update);
router.patch('/products/:id/stock', ...sellerOnly, validateId, validate(stockSchema), productCtrl.updateStock);
router.delete('/products/:id', ...sellerOnly, validateId, productCtrl.remove);

module.exports = router;