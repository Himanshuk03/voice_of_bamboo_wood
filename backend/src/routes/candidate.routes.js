const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const allowRoles = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { emailLimiter } = require('../middlewares/rateLimiter');
const { profileSchema, emailSchema, codeSchema } = require('../validators/candidate.validator');
const ctrl = require('../controllers/candidate.controller');

router.use(authenticate, allowRoles('CANDIDATE'));

router.get('/profile', ctrl.getProfile);
router.put('/profile', validate(profileSchema), ctrl.saveProfile);
router.post('/email/send-code', emailLimiter, validate(emailSchema), ctrl.sendEmailCode);
router.post('/email/verify', emailLimiter, validate(codeSchema), ctrl.verifyEmailCode);

module.exports = router;