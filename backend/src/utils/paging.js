// Turns ?page&limit&sort&dir&search into safe values.
// "sorts" is a fixed list we define, so users can never inject their own SQL.
exports.parsePaging = (query, sorts, defaultSort, defaultLimit = 10) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  const sortKey = Object.prototype.hasOwnProperty.call(sorts, query.sort) ? query.sort : defaultSort;
  const dir = String(query.dir).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const search = String(query.search || '').trim().slice(0, 60).replace(/[\\%_]/g, '\\$&');
  return { page, limit, offset: (page - 1) * limit, orderBy: `${sorts[sortKey]} ${dir}`, search };
};