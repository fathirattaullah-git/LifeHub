import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CalculatorPage } from './CalculatorPage';

async function press(...names: string[]) {
  for (const name of names) {
    await userEvent.click(screen.getByRole('button', { name }));
  }
}

describe('CalculatorPage', () => {
  it('menghitung dengan klik tombol', async () => {
    render(<CalculatorPage />);

    await press('1', '2', 'Tambah', '7', 'Sama dengan');

    expect(screen.getByRole('status')).toHaveTextContent(/^19$/);
  });

  it('menampilkan pesan saat dibagi nol', async () => {
    render(<CalculatorPage />);

    await press('5', 'Bagi', '0', 'Sama dengan');

    expect(screen.getByRole('status')).toHaveTextContent(
      'Tidak dapat dibagi nol',
    );
  });

  it('bisa dipakai lewat keyboard', async () => {
    render(<CalculatorPage />);

    await userEvent.keyboard('12+7{Enter}');

    expect(screen.getByRole('status')).toHaveTextContent(/^19$/);
  });

  it('AC mengembalikan tampilan ke nol', async () => {
    render(<CalculatorPage />);

    await press('9', 'Hapus semua');

    expect(screen.getByRole('status')).toHaveTextContent(/^0$/);
  });
});
