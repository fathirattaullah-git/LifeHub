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
    case 'NOTE_NOT_FOUND':
      return 'Catatan tidak ditemukan. Mungkin sudah dihapus.';
    case 'SCHEDULE_EVENT_NOT_FOUND':
      return 'Agenda tidak ditemukan. Mungkin sudah dihapus.';
    case 'TRANSACTION_NOT_FOUND':
      return 'Transaksi tidak ditemukan. Mungkin sudah dihapus.';
    case 'INVALID_TIME_RANGE':
      return 'Waktu selesai harus setelah waktu mulai.';
    case 'INVALID_DATE_RANGE':
      return 'Tanggal awal tidak boleh setelah tanggal akhir.';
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
