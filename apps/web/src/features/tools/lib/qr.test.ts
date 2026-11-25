import { describe, expect, it } from 'vitest';
import { MAX_TEXT_LENGTH, buildQrContent, normalizeUrl } from './qr';

describe('normalizeUrl', () => {
  it('menormalkan URL yang valid', () => {
    expect(normalizeUrl('https://contoh.com')).toBe('https://contoh.com/');
    expect(normalizeUrl('HTTP://CONTOH.COM')).toBe('http://contoh.com/');
    expect(normalizeUrl('contoh.com/path?x=1')).toBe(
      'https://contoh.com/path?x=1',
    );
    expect(normalizeUrl('localhost:3000')).toBe('https://localhost:3000/');
  });

  it('menolak skema berbahaya atau tidak didukung', () => {
    for (const input of [
      'javascript:alert(1)',
      'data:text/html,hello',
      'mailto:a@contoh.com',
      'ftp://contoh.com',
    ]) {
      expect(normalizeUrl(input)).toBeNull();
    }
  });

  it('menolak URL yang tidak lengkap atau memuat kredensial', () => {
    for (const input of [
      'contoh',
      'exa mple.com',
      'https://user:sandi@contoh.com',
      'http://',
    ]) {
      expect(normalizeUrl(input)).toBeNull();
    }
  });
});

describe('buildQrContent', () => {
  it('mengenali input kosong', () => {
    expect(buildQrContent('text', '')).toEqual({ status: 'empty' });
    expect(buildQrContent('url', '   ')).toEqual({ status: 'empty' });
  });

  it('menerima teks apa adanya', () => {
    expect(buildQrContent('text', 'halo dunia')).toEqual({
      status: 'ok',
      content: 'halo dunia',
    });
  });

  it('menolak teks yang terlalu panjang', () => {
    const result = buildQrContent('text', 'a'.repeat(MAX_TEXT_LENGTH + 1));

    expect(result.status).toBe('invalid');
  });

  it('memvalidasi dan menormalkan URL pada mode URL', () => {
    expect(buildQrContent('url', ' contoh.com ')).toEqual({
      status: 'ok',
      content: 'https://contoh.com/',
    });
    expect(buildQrContent('url', 'javascript:alert(1)').status).toBe('invalid');
  });
});
