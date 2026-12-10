const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const allowRoles = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { addSchema, updateSchema, optionsSchema } = require('../validators/cart.validator');
const ctrl = require('../controllers/cart.controller');

router.use(authenticate, allowRoles('CANDIDATE'));

router.get('/', ctrl.get);
router.post('/', validate(addSchema), ctrl.add);
router.patch('/:id', validate.validateId, validate(updateSchema), ctrl.update);
router.delete('/:id', validate.validateId, ctrl.remove);

router.patch('/:id/options', validate.validateId, validate(optionsSchema), ctrl.updateOptions);

module.exports = router;