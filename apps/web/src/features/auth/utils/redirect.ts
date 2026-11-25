const DEFAULT_REDIRECT = '/dashboard';

/**
 * Menentukan tujuan setelah login. Hanya path internal yang diterima,
 * supaya tidak bisa dipakai untuk mengalihkan pengguna ke situs lain.
 */
export function resolveRedirect(state: unknown): string {
  const from =
    typeof state === 'object' && state !== null && 'from' in state
      ? (state as { from: unknown }).from
      : undefined;

  if (
    typeof from === 'string' &&
    from.startsWith('/') &&
    !from.startsWith('//') &&
    !from.includes('\\')
  ) {
    return from;
  }
  return DEFAULT_REDIRECT;
}
