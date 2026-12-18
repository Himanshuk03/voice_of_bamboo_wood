const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const allowRoles = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { paymentLimiter } = require('../middlewares/rateLimiter');
const { checkoutSchema, verifySchema, failedSchema } = require('../validators/order.validator');
const ctrl = require('../controllers/payment.controller');

// Only logged-in candidates can pay. (The webhook is mounted separately in app.js.)
router.use(authenticate, allowRoles('CANDIDATE'));

router.post('/create-order', paymentLimiter, validate(checkoutSchema), ctrl.createOrder);
router.post('/verify', paymentLimiter, validate(verifySchema), ctrl.verify);

router.post('/failed', paymentLimiter, validate(failedSchema), ctrl.failed);

module.exports = router;