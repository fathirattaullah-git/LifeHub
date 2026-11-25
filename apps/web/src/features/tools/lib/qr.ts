export type QrMode = 'text' | 'url';

export const MAX_TEXT_LENGTH = 1000;
const MAX_URL_LENGTH = 2000;

export type QrContent =
  | { status: 'empty' }
  | { status: 'invalid'; message: string }
  | { status: 'ok'; content: string };

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;

/**
 * Mengembalikan URL http/https yang sudah dinormalisasi, atau null.
 * Alamat tanpa skema diberi https://. Skema lain (javascript:, data:,
 * mailto:, ftp:), kredensial di dalam URL, dan host tanpa titik ditolak.
 */
export function normalizeUrl(input: string): string | null {
  const candidate = HAS_SCHEME.test(input) ? input : `https://${input}`;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return null;
  }
  if (url.username || url.password) {
    return null;
  }
  if (url.hostname !== 'localhost' && !url.hostname.includes('.')) {
    return null;
  }
  return url.href;
}

export function buildQrContent(mode: QrMode, input: string): QrContent {
  if (input.trim() === '') {
    return { status: 'empty' };
  }

  if (mode === 'text') {
    if (input.length > MAX_TEXT_LENGTH) {
      return {
        status: 'invalid',
        message: `Teks terlalu panjang (maksimal ${MAX_TEXT_LENGTH} karakter).`,
      };
    }
    return { status: 'ok', content: input };
  }

  const url = normalizeUrl(input.trim());
  if (!url) {
    return {
      status: 'invalid',
      message: 'Masukkan URL yang valid, misalnya https://contoh.com.',
    };
  }
  if (url.length > MAX_URL_LENGTH) {
    return { status: 'invalid', message: 'URL terlalu panjang.' };
  }
  return { status: 'ok', content: url };
}
