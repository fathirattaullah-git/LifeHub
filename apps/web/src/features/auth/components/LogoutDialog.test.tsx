import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from '../AuthContext';
import { LogoutDialog } from './LogoutDialog';

const user = {
  id: 'u1',
  email: 'atta@contoh.com',
  displayName: 'Atta',
  timezone: 'Asia/Jakarta',
};

function renderDialog(
  logout: AuthContextValue['logout'] = vi.fn().mockResolvedValue(undefined),
) {
  const onClose = vi.fn();
  const value: AuthContextValue = {
    status: 'authenticated',
    user,
    login: vi.fn(),
    register: vi.fn(),
    logout,
    updateUser: vi.fn(),
  };

  render(
    <AuthContext.Provider value={value}>
      <LogoutDialog onClose={onClose} />
    </AuthContext.Provider>,
  );
  return { onClose, logout };
}

describe('LogoutDialog', () => {
  it('menanyakan konfirmasi dan memfokuskan tombol Batal', () => {
    renderDialog();

    expect(
      screen.getByRole('dialog', { name: 'Keluar dari LifeHub?' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Batal' })).toHaveFocus();
  });

  it('Batal menutup dialog tanpa keluar', async () => {
    const { onClose, logout } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Batal' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(logout).not.toHaveBeenCalled();
  });

  it('Keluar memanggil logout satu kali', async () => {
    const { logout } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Keluar' }));

    expect(logout).toHaveBeenCalledTimes(1);
  });

  it('menonaktifkan kedua tombol selama proses keluar berjalan', async () => {
    renderDialog(vi.fn(() => new Promise<void>(() => undefined)));

    await userEvent.click(screen.getByRole('button', { name: 'Keluar' }));

    expect(screen.getByRole('button', { name: 'Memproses...' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Batal' })).toBeDisabled();
  });
});
