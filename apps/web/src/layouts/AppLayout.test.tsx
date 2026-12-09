import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import {
  AuthContext,
  type AuthContextValue,
} from '../features/auth/AuthContext';
import { AppLayout } from './AppLayout';

function renderLayout() {
  const logout = vi.fn().mockResolvedValue(undefined);
  const value: AuthContextValue = {
    status: 'authenticated',
    user: {
      id: 'u1',
      email: 'atta@contoh.com',
      displayName: 'Atta',
      timezone: 'Asia/Jakarta',
    },
    login: vi.fn(),
    register: vi.fn(),
    logout,
    updateUser: vi.fn(),
  };

  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<p>Isi halaman</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  return { logout };
}

describe('AppLayout', () => {
  it('tidak menampilkan nama dan email pengguna di sidebar', () => {
    renderLayout();

    expect(screen.queryByText('atta@contoh.com')).not.toBeInTheDocument();
    expect(screen.queryByText('Atta')).not.toBeInTheDocument();
  });

  it('meminta konfirmasi sebelum keluar', async () => {
    const { logout } = renderLayout();

    await userEvent.click(screen.getByRole('button', { name: 'Keluar' }));
    const dialog = await screen.findByRole('dialog', {
      name: 'Keluar dari LifeHub?',
    });
    expect(logout).not.toHaveBeenCalled();

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Batal' }),
    );
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(logout).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Keluar' }));
    const secondDialog = await screen.findByRole('dialog', {
      name: 'Keluar dari LifeHub?',
    });
    await userEvent.click(
      within(secondDialog).getByRole('button', { name: 'Keluar' }),
    );

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1));
  });
});
