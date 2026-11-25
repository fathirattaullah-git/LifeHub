import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { generateQrDataUrl } from '../lib/qr-image';
import { QrGeneratorPage } from './QrGeneratorPage';

vi.mock('../lib/qr-image', () => ({ generateQrDataUrl: vi.fn() }));

describe('QrGeneratorPage', () => {
  beforeEach(() => {
    vi.mocked(generateQrDataUrl).mockReset();
    vi.mocked(generateQrDataUrl).mockResolvedValue('data:image/png;base64,AAA');
  });

  it('menampilkan peringatan dan keadaan kosong di awal', () => {
    render(<QrGeneratorPage />);

    expect(
      screen.getByText(/jangan memasukkan informasi rahasia/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Belum ada QR Code')).toBeInTheDocument();
    expect(generateQrDataUrl).not.toHaveBeenCalled();
  });

  it('membuat QR dari teks dan menyediakan unduhan PNG', async () => {
    render(<QrGeneratorPage />);

    await userEvent.type(screen.getByLabelText('Isi teks'), 'halo');

    expect(
      await screen.findByRole('img', { name: /halo/i }),
    ).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /unduh png/i });
    expect(link).toHaveAttribute('download', 'qr-code.png');
    expect(link).toHaveAttribute('href', 'data:image/png;base64,AAA');
  });

  it('menolak URL tidak valid dan menormalkan URL yang valid', async () => {
    render(<QrGeneratorPage />);

    await userEvent.click(screen.getByLabelText('URL'));
    await userEvent.type(
      screen.getByLabelText('Alamat URL'),
      'javascript:alert(1)',
    );

    expect(await screen.findByText(/URL yang valid/i)).toBeInTheDocument();
    expect(generateQrDataUrl).not.toHaveBeenCalled();

    await userEvent.clear(screen.getByLabelText('Alamat URL'));
    await userEvent.type(screen.getByLabelText('Alamat URL'), 'contoh.com');

    await waitFor(() =>
      expect(generateQrDataUrl).toHaveBeenCalledWith('https://contoh.com/'),
    );
    expect(
      await screen.findByText('Isi QR Code: https://contoh.com/'),
    ).toBeInTheDocument();
  });

  it('menampilkan pesan bila pembuatan QR gagal', async () => {
    vi.mocked(generateQrDataUrl).mockRejectedValue(new Error('gagal'));
    render(<QrGeneratorPage />);

    await userEvent.type(screen.getByLabelText('Isi teks'), 'halo');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /tidak dapat dibuat/i,
    );
  });
});
