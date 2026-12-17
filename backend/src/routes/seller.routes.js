const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const allowRoles = require('../middlewares/role');
const sellerApproved = require('../middlewares/sellerApproved');
const validate = require('../middlewares/validate');
const { uploadProductMedia } = require('../middlewares/upload');
const { lookupLimiter } = require('../middlewares/rateLimiter');
const { profileSchema, proofSchema } = require('../validators/seller.validator');
const { uploadProof } = require("../middlewares/uploadProof");
const { productSchema, stockSchema } = require('../validators/product.validator');
const { bankAddSchema, bankUpdateSchema } = require('../validators/bank.validator');
const { uploadCheque } = require('../middlewares/uploadCheque');
const sellerCtrl = require('../controllers/seller.controller');
const productCtrl = require('../controllers/product.controller');
const bankCtrl = require('../controllers/bank.controller');

const { shipSchema } = require('../validators/order.validator');
const orderCtrl = require('../controllers/order.controller');

const { validateId } = validate;
const anySeller = [authenticate, allowRoles('SELLER')];
const sellerOnly = [authenticate, allowRoles('SELLER'), sellerApproved];

// Profile, KYC and bank accounts (any seller, even before approval)
router.get('/application', ...anySeller, sellerCtrl.getApplication);
router.put('/profile', ...anySeller, validate(profileSchema), sellerCtrl.saveProfile);

router.put('/address-proof', ...anySeller, ...uploadProof, validate(proofSchema), sellerCtrl.saveProof);
router.get('/address-proof/:id/file', ...anySeller, validateId, sellerCtrl.proofFile);

router.get('/ifsc/:code', ...anySeller, lookupLimiter, bankCtrl.lookup);

router.get('/ifsc-data/banks', ...anySeller, lookupLimiter, bankCtrl.ifscBanks);
router.get('/ifsc-data/states', ...anySeller, lookupLimiter, bankCtrl.ifscStates);
router.get('/ifsc-data/districts', ...anySeller, lookupLimiter, bankCtrl.ifscDistricts);
router.get('/ifsc-data/branches', ...anySeller, lookupLimiter, bankCtrl.ifscBranches);

router.get('/banks', ...anySeller, bankCtrl.list);

router.post('/banks', ...anySeller, ...uploadCheque, validate(bankAddSchema), bankCtrl.add);
router.put('/banks/:id', ...anySeller, validateId, ...uploadCheque, validate(bankUpdateSchema), bankCtrl.update);
router.get('/banks/:id/cheque', ...anySeller, validateId, bankCtrl.cheque);

router.patch('/banks/:id/primary', ...anySeller, validateId, bankCtrl.setPrimary);
router.delete('/banks/:id', ...anySeller, validateId, bankCtrl.remove);

// Products: any seller can view; add/edit/stock/delete need APPROVED
router.get('/products', ...anySeller, productCtrl.listMine);
router.post('/products', ...sellerOnly, ...uploadProductMedia, validate(productSchema), productCtrl.create);
router.put('/products/:id', ...sellerOnly, validateId, ...uploadProductMedia, validate(productSchema), productCtrl.update);
router.patch('/products/:id/stock', ...sellerOnly, validateId, validate(stockSchema), productCtrl.updateStock);
router.delete('/products/:id', ...sellerOnly, validateId, productCtrl.remove);

// Orders received (paid orders only). A seller on HOLD can still ship orders already paid for.
router.get('/orders', ...anySeller, orderCtrl.sellerOrders);
router.patch('/orders/:id/ship', ...anySeller, validateId, validate(shipSchema), orderCtrl.ship);
router.patch('/orders/:id/deliver', ...anySeller, validateId, orderCtrl.deliver);

module.exports = router;