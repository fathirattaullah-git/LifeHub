const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

if (!API_BASE_URL) {
  throw new Error('VITE_API_BASE_URL belum diatur di apps/web/.env');
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown[];

  constructor(
    status: number,
    message: string,
    code?: string,
    details?: unknown[],
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface HttpOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string>;
}

interface ErrorBody {
  message?: string;
  code?: string;
  details?: unknown[];
}

export async function httpRequest<T>(
  path: string,
  options: HttpOptions = {},
): Promise<T> {
  const { headers, ...rest } = options;
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: {
        ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
        // Wajib untuk endpoint /auth/* (perlindungan CSRF di backend).
        'X-Requested-With': 'lifehub-web',
        ...headers,
      },
      credentials: 'include',
    });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server', 'NETWORK_ERROR');
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errorBody = (body ?? {}) as ErrorBody;
    throw new ApiError(
      response.status,
      errorBody.message ?? 'Terjadi kesalahan pada server',
      errorBody.code,
      errorBody.details,
    );
  }

  return body as T;
}
