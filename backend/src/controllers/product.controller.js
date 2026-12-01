const fs = require('fs');
const productService = require('../services/product.service');
const { success } = require('../utils/response');

const cleanup = (req) => {
  if (req.file) fs.unlink(req.file.path, () => {});
};

exports.listMine = async (req, res, next) => {
  try {
    const products = await productService.listMine(req.user.id);
    success(res, { products });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const product = await productService.create(req.user.id, req.body, req.file);
    success(res, { product }, 'Product added', 201);
  } catch (err) {
    cleanup(req);
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const product = await productService.update(req.params.id, req.user.id, req.body, req.file);
    success(res, { product }, 'Product updated');
  } catch (err) {
    cleanup(req);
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