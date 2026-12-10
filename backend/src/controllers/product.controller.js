const productService = require('../services/product.service');
const { success } = require('../utils/response');
const { discardUploads } = require('../middlewares/upload');

exports.listMine = async (req, res, next) => {
  try {
    success(res, { products: await productService.listMine(req.user.id) });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const product = await productService.create(req.user.id, req.body, req.files);
    success(res, { product }, 'Product added. It will be visible to buyers after admin approval.', 201);
  } catch (err) {
    discardUploads(req);
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const product = await productService.update(req.params.id, req.user.id, req.body, req.files);
    success(res, { product }, 'Product updated');
  } catch (err) {
    discardUploads(req);
    next(err);
  }
};

exports.updateStock = async (req, res, next) => {
  try {
    const product = await productService.updateStock(req.params.id, req.user.id, req.body.stock);
    success(res, { product }, 'Stock updated');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await productService.remove(req.params.id, req.user.id);
    success(res, {}, 'Product deleted');
  } catch (err) {
    next(err);
  }
};

exports.listPublic = async (req, res, next) => {
  try {
    const products = await productService.listPublic();
    res.set('Cache-Control', 'no-store');
    success(res, { products });
  } catch (err) {
    next(err);
  }
};

exports.getPublic = async (req, res, next) => {
  try {
    const product = await productService.getPublic(req.params.id);
    res.set('Cache-Control', 'no-store');
    success(res, { product });
  } catch (err) {
    next(err);
  }
};