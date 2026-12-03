// const router = require('express').Router();
// const authenticate = require('../middlewares/auth');
// const allowRoles = require('../middlewares/role');
// const validate = require('../middlewares/validate');
// const { sellerStatusSchema } = require('../validators/admin.validator');
// const ctrl = require('../controllers/admin.controller');

// router.use(authenticate, allowRoles('ADMIN'));

// router.get('/sellers', ctrl.listSellers);
// router.patch('/sellers/:id/status', validate.validateId, validate(sellerStatusSchema), ctrl.setSellerStatus);

// module.exports = router;




const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const allowRoles = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { sellerStatusSchema } = require('../validators/admin.validator');
const ctrl = require('../controllers/admin.controller');

router.use(authenticate, allowRoles('ADMIN')); // every admin route needs an Admin login

router.get('/sellers', ctrl.listSellers);
router.get('/approvals', ctrl.listApprovals);
router.get('/candidates', ctrl.listCandidates);
router.get('/demos', ctrl.listDemos);
router.get('/products', ctrl.listProducts);
router.get('/orders', ctrl.listOrders);
router.patch('/sellers/:id/status', validate.validateId, validate(sellerStatusSchema), ctrl.setSellerStatus);

module.exports = router;