// const AppError = require('../utils/AppError');
// const repo = require('../repositories/admin.repository');

// exports.listSellers = () => repo.listSellers();

// exports.setSellerStatus = async (userId, status) => {
//   const row = await repo.setSellerStatus(userId, status);
//   if (!row) throw new AppError('Seller not found, or the seller has not completed the profile (KYC) yet', 400);
//   return row;
// };




const AppError = require('../utils/AppError');
const { parsePaging } = require('../utils/paging');
const repo = require('../repositories/admin.repository');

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
  if (!row) throw new AppError('Seller not found, or the seller has not completed the profile (KYC) yet', 400);
  return row;
};