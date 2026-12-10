const router = require('express').Router();
const ctrl = require('../controllers/product.controller');
const validate = require('../middlewares/validate');

router.get('/', ctrl.listPublic); // public: no login needed
router.get('/:id', validate.validateId, ctrl.getPublic); // public product page

module.exports = router;