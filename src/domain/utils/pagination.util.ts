export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
}

export function buildPaginatedResult<T>(
  data: T[],
  total: number,
  limit = 50,
  offset = 0,
): PaginatedResult<T> {
  const safeLimit = Math.max(1, limit);
  const safeOffset = Math.max(0, offset);
  return {
    data,
    total,
    page: Math.floor(safeOffset / safeLimit) + 1,
    pages: Math.ceil(total / safeLimit),
  };
}
