export const createPagination = (count, rows, limit, offset) => ({
  total: count,
  limit,
  offset,
  hasNextPage: offset + rows.length < count,
  hasPreviousPage: offset > 0,
});
