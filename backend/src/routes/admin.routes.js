const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const allowRoles = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { sellerStatusSchema, demoStatusSchema } = require('../validators/admin.validator');
const ctrl = require('../controllers/admin.controller');

router.use(authenticate, allowRoles('ADMIN')); // every admin route needs an Admin login

router.get('/sellers', ctrl.listSellers);
router.get('/approvals', ctrl.listApprovals);
router.get('/candidates', ctrl.listCandidates);
router.get('/demos', ctrl.listDemos);
router.get('/products', ctrl.listProducts);
router.get('/orders', ctrl.listOrders);
router.patch('/sellers/:id/status', validate.validateId, validate(sellerStatusSchema), ctrl.setSellerStatus);

router.patch('/demos/:id/status', validate.validateId, validate(demoStatusSchema), ctrl.setDemoStatus);
router.delete('/sellers/:id', validate.validateId, ctrl.deleteSeller);

router.post('/sellers/:id/banks/:bankId/reveal', validate.validateId, ctrl.revealBank);

router.get('/sellers/:id/banks/:bankId/cheque', validate.validateId, ctrl.cheque);

router.get('/product-approvals', ctrl.listProductApprovals);
router.patch('/products/:id/status', validate.validateId, validate(sellerStatusSchema), ctrl.setProductStatus);

router.get('/products/:id', validate.validateId, ctrl.getProduct);

router.get('/sellers/:id/address-proof/:fileId', validate.validateId, ctrl.proofFile);

module.exports = router;