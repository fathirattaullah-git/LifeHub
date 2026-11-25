import { toDataURL } from 'qrcode';

/** Membuat PNG (data URL) berukuran 1024 px. Hitam di atas putih agar mudah dipindai. */
export function generateQrDataUrl(content: string): Promise<string> {
  return toDataURL(content, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 1024,
    color: { dark: '#000000', light: '#ffffff' },
  });
}
