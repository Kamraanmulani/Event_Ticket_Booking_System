import { type ApiError, errorFromResponse, networkError } from './ApiError';

export { ApiError } from './ApiError';

export interface ApiClientOptions {
  baseUrl: string;
  getToken?: () => string | null;
  onUnauthorized?: () => void;
}

export function createApiClient({ baseUrl, getToken, onUnauthorized }: ApiClientOptions) {
  async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers = new Headers();
    if (body !== undefined) headers.set('Content-Type', 'application/json');
    const token = getToken?.() ?? null;
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    }).catch(() => {
      throw networkError();
    });

    if (!response.ok) {
      const error = await errorFromResponse(response);
      if (isSessionRejected(error, token)) onUnauthorized?.();
      throw error;
    }

    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  function isSessionRejected(error: ApiError, sentToken: string | null) {
    // A wrong password is a 401 too, and a late reply must not end a newer session.
    return (
      error.status === 401 &&
      error.code !== 'INVALID_CREDENTIALS' &&
      (getToken?.() ?? null) === sentToken
    );
  }

  return {
    get: <T>(path: string) => request<T>('GET', path),
    post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
    put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
    delete: (path: string) => request<void>('DELETE', path),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
