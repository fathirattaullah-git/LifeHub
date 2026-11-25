import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from '../api/client';
import { ApiError } from '../api/http';
import {
  clearSession,
  getSession,
  refreshSession,
  setSession,
} from './session';

const user = {
  id: 'u1',
  email: 'a@contoh.com',
  displayName: 'A',
  timezone: 'Asia/Jakarta',
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('session', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    clearSession();
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('menggabungkan refresh bersamaan menjadi satu request', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ data: { accessToken: 't1', user } }),
    );

    const [a, b] = await Promise.all([refreshSession(), refreshSession()]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(a?.accessToken).toBe('t1');
    expect(b).toEqual(a);
    expect(getSession()?.user.email).toBe('a@contoh.com');
  });

  it('menghapus sesi bila refresh gagal', async () => {
    setSession({ accessToken: 'lama', user });
    fetchMock.mockResolvedValue(
      jsonResponse({ code: 'INVALID_REFRESH_TOKEN', message: 'x' }, 401),
    );

    expect(await refreshSession()).toBeNull();
    expect(getSession()).toBeNull();
  });

  it('memperbarui token lalu mengulang request saat menerima 401', async () => {
    setSession({ accessToken: 'kedaluwarsa', user });
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({ code: 'UNAUTHORIZED', message: 'x' }, 401),
      )
      .mockResolvedValueOnce(
        jsonResponse({ data: { accessToken: 'baru', user } }),
      )
      .mockResolvedValueOnce(jsonResponse({ data: { ok: true } }));

    const result = await apiRequest<{ data: { ok: boolean } }>('/profiles/me');

    expect(result.data.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const retryInit = fetchMock.mock.calls[2][1] as {
      headers: Record<string, string>;
    };
    expect(retryInit.headers.Authorization).toBe('Bearer baru');
  });

  it('tidak mengulang request bila refresh gagal', async () => {
    setSession({ accessToken: 'kedaluwarsa', user });
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({ code: 'UNAUTHORIZED', message: 'x' }, 401),
      )
      .mockResolvedValueOnce(
        jsonResponse({ code: 'INVALID_REFRESH_TOKEN', message: 'x' }, 401),
      );

    await expect(apiRequest('/profiles/me')).rejects.toBeInstanceOf(ApiError);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(getSession()).toBeNull();
  });
});
