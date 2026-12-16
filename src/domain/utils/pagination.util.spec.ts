import { buildPaginatedResult } from './pagination.util';

describe('pagination.util', () => {
  it('computes page and total pages from limit and offset', () => {
    const result = buildPaginatedResult(['a', 'b'], 25, 10, 10);
    expect(result).toEqual({
      data: ['a', 'b'],
      total: 25,
      page: 2,
      pages: 3,
    });
  });

  it('guards against zero or negative limit and offset', () => {
    const result = buildPaginatedResult([], 0, 0, -5);
    expect(result).toEqual({
      data: [],
      total: 0,
      page: 1,
      pages: 0,
    });
  });
});
