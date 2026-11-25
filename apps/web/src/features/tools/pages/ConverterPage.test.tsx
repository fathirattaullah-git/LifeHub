import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ConverterPage } from './ConverterPage';

describe('ConverterPage', () => {
  it('menampilkan hasil awal meter ke sentimeter', () => {
    render(<ConverterPage />);

    expect(screen.getByRole('status')).toHaveTextContent('100 cm');
  });

  it('mengubah satuan asal, tujuan, dan nilai', async () => {
    render(<ConverterPage />);

    await userEvent.selectOptions(screen.getByLabelText('Dari'), 'km');
    await userEvent.selectOptions(screen.getByLabelText('Ke'), 'm');
    await userEvent.clear(screen.getByLabelText('Nilai'));
    await userEvent.type(screen.getByLabelText('Nilai'), '2');

    expect(screen.getByRole('status')).toHaveTextContent('2000 m');
  });

  it('menampilkan pesan untuk input yang bukan angka', async () => {
    render(<ConverterPage />);

    await userEvent.clear(screen.getByLabelText('Nilai'));
    await userEvent.type(screen.getByLabelText('Nilai'), 'abc');

    expect(
      screen.getByText('Masukkan angka yang valid, misalnya 12,5.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).not.toHaveTextContent('cm');
  });

  it('menukar satuan asal dan tujuan', async () => {
    render(<ConverterPage />);

    await userEvent.click(screen.getByRole('button', { name: 'Tukar satuan' }));

    expect(screen.getByRole('status')).toHaveTextContent('0,01 m');
  });

  it('berpindah ke kategori suhu', async () => {
    render(<ConverterPage />);

    await userEvent.click(screen.getByLabelText('Suhu'));

    expect(screen.getByRole('status')).toHaveTextContent('33,8 °F');
  });
});
