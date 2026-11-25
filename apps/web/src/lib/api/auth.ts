import type { AuthSuccessResponse } from '../../types/auth';
import { httpRequest } from './http';

export interface LoginBody {
  email: string;
  password: string;
}

export interface RegisterBody {
  email: string;
  password: string;
  displayName?: string;
}

// Memakai httpRequest (bukan apiRequest): 401 pada login berarti
// "password salah", bukan "token kedaluwarsa", jadi tidak boleh di-refresh.
export function login(body: LoginBody) {
  return httpRequest<AuthSuccessResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function register(body: RegisterBody) {
  return httpRequest<AuthSuccessResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function logout() {
  return httpRequest<null>('/auth/logout', { method: 'POST' });
}
