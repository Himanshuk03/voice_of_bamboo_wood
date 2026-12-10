const cartService = require('../services/cart.service');
const { success } = require('../utils/response');

exports.get = async (req, res, next) => {
  try {
    const items = await cartService.getCart(req.user.id);
    success(res, { items });
  } catch (err) {
    next(err);
  }
};

exports.add = async (req, res, next) => {
  try {
    const items = await cartService.add(req.user.id, req.body);
    success(res, { items }, 'Added to cart', 201);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const items = await cartService.updateQuantity(req.user.id, req.params.id, req.body.quantity);
    success(res, { items }, 'Cart updated');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const items = await cartService.remove(req.user.id, req.params.id);
    success(res, { items }, 'Removed from cart');
  } catch (err) {
    next(err);
  }
};

exports.updateOptions = async (req, res, next) => {
  try {
    const items = await cartService.updateOptions(req.user.id, req.params.id, req.body);
    success(res, { items }, 'Flute options saved');
  } catch (err) {
    next(err);
  }
};