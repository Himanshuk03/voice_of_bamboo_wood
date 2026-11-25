const router = require('express').Router();
const ctrl = require('../controllers/auth.controller');
const validate = require('../middlewares/validate');
const authenticate = require('../middlewares/auth');
const { otpLimiter, authLimiter } = require('../middlewares/rateLimiter');
const { sendOtpSchema, verifyOtpSchema } = require('../validators/auth.validator');

router.post('/send-otp', otpLimiter, validate(sendOtpSchema), ctrl.sendOtp);
router.post('/verify-otp', authLimiter, validate(verifyOtpSchema), ctrl.verifyOtp);
router.get('/me', authenticate, ctrl.me);
router.post('/logout', ctrl.logout);

module.exports = router;