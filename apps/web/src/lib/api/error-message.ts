import { ApiError } from './http';

const FALLBACK = 'Terjadi kesalahan. Silakan coba lagi.';

export function getErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return FALLBACK;
  }

  switch (error.code) {
    case 'INVALID_CREDENTIALS':
      return 'Email atau password salah.';
    case 'EMAIL_ALREADY_REGISTERED':
      return 'Email ini sudah terdaftar. Silakan masuk.';
    case 'TASK_NOT_FOUND':
      return 'Tugas tidak ditemukan. Mungkin sudah dihapus.';
    case 'TOO_MANY_REQUESTS':
      return 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.';
    case 'VALIDATION_ERROR':
      return 'Data yang dimasukkan tidak valid. Periksa kembali formulirnya.';
    case 'NETWORK_ERROR':
      return 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.';
    default:
      return FALLBACK;
  }
}
