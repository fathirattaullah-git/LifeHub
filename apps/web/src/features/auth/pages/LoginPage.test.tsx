import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/api/http';
import { AuthContext, type AuthContextValue } from '../AuthContext';
import { LoginPage } from './LoginPage';

function renderLogin(overrides: Partial<AuthContextValue> = {}) {
  const value: AuthContextValue = {
    status: 'unauthenticated',
    user: null,
    login: vi.fn().mockResolvedValue(undefined),
    register: vi.fn(),
    logout: vi.fn(),
    updateUser: vi.fn(),
    ...overrides,
  };

  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  return value;
}

describe('LoginPage', () => {
  it('menampilkan pesan validasi saat form kosong dikirim', async () => {
    const value = renderLogin();

    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(await screen.findByText('Email wajib diisi')).toBeInTheDocument();
    expect(screen.getByText('Password wajib diisi')).toBeInTheDocument();
    expect(value.login).not.toHaveBeenCalled();
  });

  it('memanggil login dengan data yang diisi', async () => {
    const value = renderLogin();

    await userEvent.type(screen.getByLabelText('Email'), 'a@contoh.com');
    await userEvent.type(screen.getByLabelText('Password'), 'PasswordKuat123');
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }));

    await waitFor(() =>
      expect(value.login).toHaveBeenCalledWith({
        email: 'a@contoh.com',
        password: 'PasswordKuat123',
      }),
    );
  });

  it('menampilkan pesan error dari server', async () => {
    renderLogin({
      login: vi
        .fn()
        .mockRejectedValue(new ApiError(401, 'x', 'INVALID_CREDENTIALS')),
    });

    await userEvent.type(screen.getByLabelText('Email'), 'a@contoh.com');
    await userEvent.type(screen.getByLabelText('Password'), 'SalahSemua123');
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email atau password salah.',
    );
  });
});
