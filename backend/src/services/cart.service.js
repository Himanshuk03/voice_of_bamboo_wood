const AppError = require('../utils/AppError');
const repo = require('../repositories/cart.repository');

const MAX_PER_ITEM = 10;

const clean = (b) => ({
  holding_style: b.holding_style || null,
  thread_option: b.thread_option || null,
  thread_color1: b.thread_option === 'CUSTOM' ? b.thread_color1 || null : null,
  thread_color2: b.thread_option === 'CUSTOM' ? b.thread_color2 || null : null,
  flute_type: b.flute_type || null,
  engrave_text: (b.engrave_text || '').trim() || null,
});

// const hasAny = (o) => Object.values(o).some(Boolean);
const hasAny = (o) => Object.entries(o).some(([k, v]) => k !== 'engrave_text' && v);

// The flute type must be one the seller offers. If only one is offered, it is chosen automatically.
const applyType = (o, types) => {
  const list = types || [];
  if (o.flute_type && !list.includes(o.flute_type)) {
    throw new AppError('The seller does not offer this flute type for this product.', 400);
  }
  if (!o.flute_type && list.length === 1) o.flute_type = list[0];
};

const isComplete = (o, types) =>
  !!(
    o.holding_style &&
    o.thread_option &&
    (o.thread_option !== 'CUSTOM' || (o.thread_color1 && o.thread_color2)) &&
    (!(types && types.length) || o.flute_type)
  );

const decorate = (rows) => rows.map((r) => ({ ...r, options_complete: isComplete(r, r.flute_types) }));

exports.getCart = async (userId) => decorate(await repo.getCart(userId));

exports.add = async (userId, body) => {
  const { product_id, quantity } = body;
  const product = await repo.getProductForCart(product_id);
  if (!product || !product.available) throw new AppError('This flute is no longer available.', 404);
  if (product.stock < 1) throw new AppError('This flute is out of stock.', 400);

  const existing = await repo.getItemByProduct(userId, product_id);
  const newQty = (existing ? existing.quantity : 0) + quantity;
  if (newQty > MAX_PER_ITEM) throw new AppError(`You can buy at most ${MAX_PER_ITEM} of one flute.`, 400);
  if (newQty > product.stock) throw new AppError(`Only ${product.stock} in stock.`, 400);

  // Options sent now replace the old ones. If none were sent, the old ones are kept.
  let opts = clean(body);
  if (!hasAny(opts) && existing) opts = clean(existing);
  applyType(opts, product.flute_types);

  await repo.upsertItem(userId, product_id, newQty, opts);
  return decorate(await repo.getCart(userId));
};

exports.updateQuantity = async (userId, itemId, quantity) => {
  const item = await repo.getItemWithProduct(itemId, userId);
  if (!item) throw new AppError('Cart item not found.', 404);
  if (!item.available) throw new AppError('This flute is no longer available. Please remove it.', 400);
  if (quantity > item.stock) throw new AppError(`Only ${item.stock} in stock.`, 400);

  await repo.setQuantity(itemId, userId, quantity);
  return decorate(await repo.getCart(userId));
};

exports.updateOptions = async (userId, itemId, body) => {
  const item = await repo.getItemWithProduct(itemId, userId);
  if (!item) throw new AppError('Cart item not found.', 404);
  if (!item.available) throw new AppError('This flute is no longer available. Please remove it.', 400);

  const opts = clean(body);
  applyType(opts, item.flute_types);
  if (!isComplete(opts, item.flute_types)) {
    throw new AppError('Please select the holding style, thread colour combination and flute type.', 400);
  }
  await repo.setOptions(itemId, userId, opts);
  return decorate(await repo.getCart(userId));
};

exports.remove = async (userId, itemId) => {
  const removed = await repo.removeItem(itemId, userId);
  if (!removed) throw new AppError('Cart item not found.', 404);
  return decorate(await repo.getCart(userId));
};

exports.isComplete = isComplete;