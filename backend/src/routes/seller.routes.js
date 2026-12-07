// const router = require('express').Router();
// const authenticate = require('../middlewares/auth');
// const allowRoles = require('../middlewares/role');
// const sellerApproved = require('../middlewares/sellerApproved');
// const validate = require('../middlewares/validate');
// const { uploadProductImage } = require('../middlewares/upload');
// const { applySchema } = require('../validators/seller.validator');
// const { productSchema, stockSchema } = require('../validators/product.validator');
// const sellerCtrl = require('../controllers/seller.controller');
// const productCtrl = require('../controllers/product.controller');

// const { validateId } = validate;
// const sellerOnly = [authenticate, allowRoles('SELLER'), sellerApproved];

// // Application (a logged-in candidate applies to become a seller)
// router.post('/apply', authenticate, allowRoles('CANDIDATE'), validate(applySchema), sellerCtrl.apply);
// router.get('/application', authenticate, sellerCtrl.getApplication);

// // Products (approved sellers only)
// router.get('/products', ...sellerOnly, productCtrl.listMine);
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
const { profileSchema } = require('../validators/seller.validator');
const { productSchema, stockSchema } = require('../validators/product.validator');
const sellerCtrl = require('../controllers/seller.controller');
const productCtrl = require('../controllers/product.controller');

const { validateId } = validate;
const sellerOnly = [authenticate, allowRoles('SELLER'), sellerApproved];

// Profile and KYC (any seller, even before approval)
router.get('/application', authenticate, allowRoles('SELLER'), sellerCtrl.getApplication);
router.put('/profile', authenticate, allowRoles('SELLER'), validate(profileSchema), sellerCtrl.saveProfile);

// Products (approved sellers only)
router.get('/products', authenticate, allowRoles('SELLER'), productCtrl.listMine);
router.post('/products', ...sellerOnly, uploadProductImage, validate(productSchema), productCtrl.create);
router.put('/products/:id', ...sellerOnly, validateId, uploadProductImage, validate(productSchema), productCtrl.update);
router.patch('/products/:id/stock', ...sellerOnly, validateId, validate(stockSchema), productCtrl.updateStock);
router.delete('/products/:id', ...sellerOnly, validateId, productCtrl.remove);

module.exports = router;