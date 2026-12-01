const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const allowRoles = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { sellerStatusSchema } = require('../validators/admin.validator');
const ctrl = require('../controllers/admin.controller');

router.use(authenticate, allowRoles('ADMIN'));

router.get('/sellers', ctrl.listSellers);
router.patch('/sellers/:id/status', validate.validateId, validate(sellerStatusSchema), ctrl.setSellerStatus);

module.exports = router;