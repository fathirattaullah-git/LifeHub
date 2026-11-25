import { useQueryClient } from '@tanstack/react-query';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  login as requestLogin,
  logout as requestLogout,
  register as requestRegister,
  type LoginBody,
  type RegisterBody,
} from '../../lib/api/auth';
import {
  clearSession,
  getSession,
  refreshSession,
  setSession,
  setSessionUser,
  subscribe,
} from '../../lib/auth/session';
import type { AuthUser } from '../../types/auth';
import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
} from './AuthContext';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
}

function readState(): AuthState {
  const session = getSession();
  return session
    ? { status: 'authenticated', user: session.user }
    : { status: 'unauthenticated', user: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<AuthState>({
    status: 'loading',
    user: null,
  });

  useEffect(() => {
    let isActive = true;

    const unsubscribe = subscribe(() => {
      if (!isActive) return;
      const next = readState();
      if (next.status === 'unauthenticated') {
        // Jangan sisakan data pengguna sebelumnya di cache.
        queryClient.clear();
      }
      setState(next);
    });

    // Pulihkan sesi dari cookie refresh saat aplikasi dimuat.
    void refreshSession().then(() => {
      if (isActive) setState(readState());
    });

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [queryClient]);

  const login = useCallback(async (body: LoginBody) => {
    const response = await requestLogin(body);
    setSession(response.data);
  }, []);

  const register = useCallback(async (body: RegisterBody) => {
    const response = await requestRegister(body);
    setSession(response.data);
  }, []);

  const logout = useCallback(async () => {
    try {
      await requestLogout();
    } catch {
      // Sesi lokal tetap dihapus walau server tidak terjangkau.
    }
    clearSession();
  }, []);

  const updateUser = useCallback((user: AuthUser) => {
    setSessionUser(user);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, login, register, logout, updateUser }),
    [state, login, register, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
