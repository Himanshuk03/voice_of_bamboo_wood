const demoService = require('../services/demo.service');
const { success } = require('../utils/response');

exports.requestDemo = async (req, res, next) => {
  try {
    await demoService.requestDemo(req.body);
    success(res, {}, 'Thank you! We will contact you soon.', 201);
  } catch (err) {
    next(err);
  }
};