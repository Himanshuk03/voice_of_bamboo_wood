const AppError = require('../utils/AppError');
const repo = require('../repositories/cart.repository');

const MAX_PER_ITEM = 10;

exports.getCart = (userId) => repo.getCart(userId);

exports.add = async (userId, { product_id, quantity }) => {
  const product = await repo.getProductForCart(product_id);
  if (!product || !product.available) {
    throw new AppError('This flute is no longer available', 404);
  }
  if (product.stock < 1) throw new AppError('This flute is out of stock', 400);

  const existing = await repo.getItemByProduct(userId, product_id);
  const newQty = (existing ? existing.quantity : 0) + quantity;
  if (newQty > MAX_PER_ITEM) {
    throw new AppError(`You can buy at most ${MAX_PER_ITEM} of one flute`, 400);
  }
  if (newQty > product.stock) {
    throw new AppError(`Only ${product.stock} in stock`, 400);
  }

  await repo.upsertItem(userId, product_id, newQty);
  return repo.getCart(userId);
};

exports.updateQuantity = async (userId, itemId, quantity) => {
  const item = await repo.getItemWithProduct(itemId, userId);
  if (!item) throw new AppError('Cart item not found', 404);
  if (!item.available) {
    throw new AppError('This flute is no longer available. Please remove it.', 400);
  }
  if (quantity > item.stock) throw new AppError(`Only ${item.stock} in stock`, 400);

  await repo.setQuantity(itemId, userId, quantity);
  return repo.getCart(userId);
};

exports.remove = async (userId, itemId) => {
  const removed = await repo.removeItem(itemId, userId);
  if (!removed) throw new AppError('Cart item not found', 404);
  return repo.getCart(userId);
};