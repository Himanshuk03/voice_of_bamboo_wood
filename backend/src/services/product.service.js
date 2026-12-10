const fs = require('fs');
const path = require('path');
const AppError = require('../utils/AppError');
const repo = require('../repositories/product.repository');

const ROOT = path.join(__dirname, '../../uploads');
const urlOf = (file, sub) => `/uploads/${sub}/${file.filename}`;

// Turns a saved url back into a file path (only our own folders and file names are accepted)
const fileOf = (url) => {
  const m = /^\/uploads\/(products|models)\/([A-Za-z0-9]+\.[a-z0-9]+)$/.exec(url || '');
  return m ? path.join(ROOT, m[1], m[2]) : null;
};
const removeFiles = (urls) =>
  urls.forEach((u) => {
    const f = fileOf(u);
    if (f) fs.unlink(f, () => { });
  });

const parseKeep = (raw) => {
  let list;
  try {
    list = JSON.parse(raw || '[]');
  } catch {
    list = null;
  }
  if (!Array.isArray(list) || !list.every((n) => Number.isInteger(n) && n > 0)) {
    throw new AppError('Invalid image list', 400);
  }
  return list;
};

const fieldsOf = (b) => ({
  name: b.name,
  type: b.type,
  description: b.description,
  price: b.price,
  mrp: b.mrp,
  stock: b.stock,
  flute_types: [...b.flute_types].sort(),
});

exports.listMine = (sellerId) => repo.listBySeller(sellerId);
exports.listPublic = () => repo.listPublic();

exports.create = async (sellerId, body, files) => {
  const imgs = (files && files.images) || [];
  if (imgs.length < 1) throw new AppError('Please add at least 1 product image (maximum 5)', 400);
  const model = files.model && files.model[0];
  return repo.create({
    seller_id: sellerId,
    ...fieldsOf(body),
    images: imgs.map((f) => urlOf(f, 'products')),
    model_url: model ? urlOf(model, 'models') : null,
  });
};

exports.update = async (id, sellerId, body, files) => {
  const keepIds = parseKeep(body.keep_image_ids);
  const newImages = ((files && files.images) || []).map((f) => urlOf(f, 'products'));
  const modelFile = files && files.model && files.model[0];

  const result = await repo.update(id, sellerId, {
    ...fieldsOf(body),
    keepIds,
    newImages,
    model: { change: Boolean(modelFile) || body.remove_model, url: modelFile ? urlOf(modelFile, 'models') : null },
  });

  if (result.status === 'NOT_FOUND') throw new AppError('Product not found', 404);
  if (result.status === 'TOO_MANY') throw new AppError('Maximum 5 images per product', 400);
  if (result.status === 'NO_IMAGE') throw new AppError('Please keep or add at least 1 product image', 400);

  removeFiles(result.removed); // old files are removed only after the save succeeded
  return result.product;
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

// Product page for buyers (only PASS products)
exports.getPublic = async (id) => {
  const p = await repo.getDetail(id, true);
  if (!p) throw new AppError('This flute is not available.', 404);
  const { seller_id, ...safe } = p; // the seller's internal id is not needed by buyers
  return safe;
};