import { describe, expect, it } from 'vitest';
import { resolveRedirect } from './redirect';

describe('resolveRedirect', () => {
  it('memakai tujuan internal yang valid', () => {
    expect(resolveRedirect({ from: '/tools?x=1' })).toBe('/tools?x=1');
  });

  it('kembali ke dashboard bila tidak ada tujuan', () => {
    expect(resolveRedirect(null)).toBe('/dashboard');
    expect(resolveRedirect(undefined)).toBe('/dashboard');
    expect(resolveRedirect({})).toBe('/dashboard');
  });

  it('menolak alamat eksternal atau mencurigakan', () => {
    for (const from of [
      '//evil.com',
      'https://evil.com',
      '/\\evil.com',
      'tools',
    ]) {
      expect(resolveRedirect({ from })).toBe('/dashboard');
    }
  });
});
