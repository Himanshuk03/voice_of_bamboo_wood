const AppError = require('../utils/AppError');
const { parsePaging } = require('../utils/paging');
const repo = require('../repositories/admin.repository');

const bankService = require('./bank.service');

const productRepo = require('../repositories/product.repository');

const sellerService = require('./seller.service');

const paged = async (fn, sorts, defaultSort, query, size) => {
  const pg = parsePaging(query, sorts, defaultSort, size);
  const data = await fn(pg);
  return { ...data, page: pg.page, limit: pg.limit };
};

exports.listSellers = (q) => paged(repo.listSellers, repo.SORTS.sellers, 'date', q);
exports.listCandidates = (q) => paged(repo.listCandidates, repo.SORTS.candidates, 'date', q);
exports.listDemos = (q) => paged(repo.listDemos, repo.SORTS.demos, 'date', q);
exports.listProducts = (q) => paged(repo.listProducts, repo.SORTS.products, 'date', q, 10);
exports.listOrders = (q) => paged(repo.listOrders, repo.SORTS.orders, 'date', q);
exports.listApprovals = () => repo.listApprovals();

exports.setSellerStatus = async (userId, status) => {
  const row = await repo.setSellerStatus(userId, status);
    if (!row) throw new AppError('Seller not found, or KYC, address proof or a primary bank account with a cheque image is still missing', 400);
  return row;
};

exports.setDemoStatus = async (id, status) => {
  const row = await repo.setDemoStatus(id, status);
  if (!row) throw new AppError('Demo request not found', 404);
  return row;
};

exports.deleteSeller = async (id) => {
  const result = await repo.deleteSeller(id);
  if (result === 'NOT_FOUND') throw new AppError('Seller not found', 404);
  if (result === 'HAS_ORDERS') {
    throw new AppError('This seller already has orders, so the account cannot be deleted. Use Hold instead.', 409);
  }
};

exports.revealBank = (adminId, sellerId, bankId) => bankService.reveal(adminId, sellerId, bankId);

exports.chequePath = (sellerId, bankId) => bankService.chequePath(sellerId, bankId);

exports.listProductApprovals = () => repo.listProductApprovals();

exports.setProductStatus = async (id, status) => {
  const row = await repo.setProductStatus(id, status);
  if (!row) throw new AppError('Product not found', 404);
  return row;
};

exports.getProduct = async (id) => {
  const product = await productRepo.getDetail(id, false); // admin can see any active product
  if (!product) throw new AppError('This flute is not available.', 404);
  return { product };
};

exports.proofPath = (sellerId, fileId) => sellerService.proofPath(sellerId, fileId);