import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { routes } from './router';

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return render(<RouterProvider router={router} />);
}

describe('routes', () => {
  it('menampilkan landing page di /', async () => {
    renderAt('/');

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      /kebutuhan digital harianmu/i,
    );
  });

  it('menampilkan Tools Center di /tools', async () => {
    renderAt('/tools');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tools Center' }),
    ).toBeInTheDocument();
  });

  it('menampilkan placeholder jujur di /finance', async () => {
    renderAt('/finance');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Keuangan' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/belum tersedia/i)).toBeInTheDocument();
  });

  it('menampilkan halaman 404 untuk alamat yang tidak ada', async () => {
    renderAt('/ngawur');

    expect(
      await screen.findByRole('heading', { name: 'Halaman tidak ditemukan' }),
    ).toBeInTheDocument();
  });
});
