import type {
  AuthSession,
  AuthSuccessResponse,
  AuthUser,
} from '../../types/auth';
import { httpRequest } from '../api/http';

type Listener = () => void;

let currentSession: AuthSession | null = null;
let inflightRefresh: Promise<AuthSession | null> | null = null;
const listeners = new Set<Listener>();

function notify(): void {
  listeners.forEach((listener) => {
    listener();
  });
}

export function getSession(): AuthSession | null {
  return currentSession;
}

export function getAccessToken(): string | null {
  return currentSession?.accessToken ?? null;
}

export function setSession(next: AuthSession): void {
  currentSession = next;
  notify();
}

export function setSessionUser(user: AuthUser): void {
  if (!currentSession) return;
  currentSession = { ...currentSession, user };
  notify();
}

export function clearSession(): void {
  if (currentSession === null) return;
  currentSession = null;
  notify();
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function requestRefresh(): Promise<AuthSession | null> {
  try {
    const response = await httpRequest<AuthSuccessResponse>('/auth/refresh', {
      method: 'POST',
    });
    setSession(response.data);
    return response.data;
  } catch {
    clearSession();
    return null;
  }
}

/**
 * Banyak pemanggil bersamaan berbagi satu request refresh. Tanpa ini,
 * dua refresh dengan cookie yang sama dianggap pemakaian ulang token.
 */
export function refreshSession(): Promise<AuthSession | null> {
  inflightRefresh ??= requestRefresh().finally(() => {
    inflightRefresh = null;
  });
  return inflightRefresh;
}
