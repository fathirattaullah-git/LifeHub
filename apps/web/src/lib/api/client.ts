import { getAccessToken, refreshSession } from '../auth/session';
import { ApiError, httpRequest, type HttpOptions } from './http';

export { ApiError };

function withAuth(options: HttpOptions): HttpOptions {
  const token = getAccessToken();
  if (!token) return options;
  return {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  };
}

/** Request ke endpoint privat: memasang token dan memperbaruinya saat 401. */
export async function apiRequest<T>(
  path: string,
  options: HttpOptions = {},
): Promise<T> {
  try {
    return await httpRequest<T>(path, withAuth(options));
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) {
      throw error;
    }

    const session = await refreshSession();
    if (!session) {
      throw error;
    }
    return httpRequest<T>(path, withAuth(options));
  }
}
