import { buildPageMeta } from './pagination';

describe('buildPageMeta', () => {
  it('menghitung jumlah halaman', () => {
    expect(buildPageMeta(5, 2, 2)).toEqual({
      page: 2,
      limit: 2,
      total: 5,
      totalPages: 3,
    });
  });

  it('minimal satu halaman walau datanya kosong', () => {
    expect(buildPageMeta(0, 1, 20).totalPages).toBe(1);
  });
});
