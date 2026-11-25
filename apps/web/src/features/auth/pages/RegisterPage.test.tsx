import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from '../AuthContext';
import { RegisterPage } from './RegisterPage';

function renderRegister() {
  const value: AuthContextValue = {
    status: 'unauthenticated',
    user: null,
    login: vi.fn(),
    register: vi.fn().mockResolvedValue(undefined),
    logout: vi.fn(),
    updateUser: vi.fn(),
  };

  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  return value;
}

describe('RegisterPage', () => {
  it('menolak konfirmasi password yang berbeda', async () => {
    const value = renderRegister();

    await userEvent.type(screen.getByLabelText('Email'), 'a@contoh.com');
    await userEvent.type(screen.getByLabelText('Password'), 'PasswordKuat123');
    await userEvent.type(
      screen.getByLabelText('Konfirmasi password'),
      'Berbeda12345',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Daftar' }));

    expect(
      await screen.findByText('Konfirmasi password tidak sama'),
    ).toBeInTheDocument();
    expect(value.register).not.toHaveBeenCalled();
  });

  it('mengirim data pendaftaran tanpa nama bila dikosongkan', async () => {
    const value = renderRegister();

    await userEvent.type(screen.getByLabelText('Email'), 'a@contoh.com');
    await userEvent.type(screen.getByLabelText('Password'), 'PasswordKuat123');
    await userEvent.type(
      screen.getByLabelText('Konfirmasi password'),
      'PasswordKuat123',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Daftar' }));

    await waitFor(() =>
      expect(value.register).toHaveBeenCalledWith({
        email: 'a@contoh.com',
        password: 'PasswordKuat123',
        displayName: undefined,
      }),
    );
  });
});
