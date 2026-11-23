import { render, screen } from '@testing-library/react';
import { Clock } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('menampilkan judul, deskripsi, dan aksi', () => {
    render(
      <EmptyState
        icon={Clock}
        title="Belum ada data"
        description="Mulai dengan menambah data."
        action={<button type="button">Tambah</button>}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Belum ada data' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Mulai dengan menambah data.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tambah' })).toBeInTheDocument();
  });
});
