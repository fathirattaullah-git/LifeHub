import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('menampilkan teks dan memanggil onClick', async () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Simpan</Button>);

    await userEvent.click(screen.getByRole('button', { name: 'Simpan' }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('nonaktif dan menampilkan teks proses saat loading', () => {
    render(<Button isLoading>Simpan</Button>);

    expect(screen.getByRole('button', { name: 'Memproses...' })).toBeDisabled();
  });

  it('bertipe button secara bawaan', () => {
    render(<Button>Simpan</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });
});
