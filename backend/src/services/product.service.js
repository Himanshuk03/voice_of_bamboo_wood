const AppError = require('../utils/AppError');
const repo = require('../repositories/product.repository');

const imagePath = (file) => (file ? `/uploads/products/${file.filename}` : null);

exports.listMine = (sellerId) => repo.listBySeller(sellerId);

exports.create = (sellerId, body, file) =>
  repo.create({ seller_id: sellerId, ...body, image_url: imagePath(file) });

exports.update = async (id, sellerId, body, file) => {
  const product = await repo.update(id, sellerId, { ...body, image_url: imagePath(file) });
  if (!product) throw new AppError('Product not found', 404);
  return product;
};

exports.updateStock = async (id, sellerId, stock) => {
  const product = await repo.updateStock(id, sellerId, stock);
  if (!product) throw new AppError('Product not found', 404);
  return product;
};

exports.remove = async (id, sellerId) => {
  const row = await repo.softDelete(id, sellerId);
  if (!row) throw new AppError('Product not found', 404);
};

exports.listPublic = () => repo.listPublic();