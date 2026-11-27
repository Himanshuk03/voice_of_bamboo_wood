const router = require('express').Router();
const ctrl = require('../controllers/demo.controller');
const validate = require('../middlewares/validate');
const { authLimiter } = require('../middlewares/rateLimiter');
const { demoSchema } = require('../validators/demo.validator');

router.post('/', authLimiter, validate(demoSchema), ctrl.requestDemo);

module.exports = router;