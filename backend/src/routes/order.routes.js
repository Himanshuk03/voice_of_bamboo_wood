const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const allowRoles = require('../middlewares/role');
const ctrl = require('../controllers/order.controller');

router.get('/my', authenticate, allowRoles('CANDIDATE'), ctrl.myOrders);

module.exports = router;