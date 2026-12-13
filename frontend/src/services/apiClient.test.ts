import { beforeEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse, mockFetch, sentRequest } from '../test/fetchMock';
import { ApiError, createApiClient } from './apiClient';

const baseUrl = 'http://api.test';
let fetchMock: ReturnType<typeof mockFetch>;

beforeEach(() => {
  fetchMock = mockFetch();
});

describe('requests', () => {
  it('gets a path under the base URL and returns the parsed body', async () => {
    fetchMock.mockResolvedValue(jsonResponse([{ id: '1' }]));

    const result = await createApiClient({ baseUrl }).get('/api/events');

    expect(result).toEqual([{ id: '1' }]);
    expect(sentRequest(fetchMock)).toMatchObject({
      url: 'http://api.test/api/events',
      method: 'GET',
    });
  });

  it.each(['post', 'put'] as const)('sends a %s body as JSON', async (method) => {
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }));

    await createApiClient({ baseUrl })[method]('/api/events', { seats: 2 });

    const request = sentRequest(fetchMock);
    expect(request.method).toBe(method.toUpperCase());
    expect(request.body).toBe('{"seats":2}');
    expect(request.headers.get('Content-Type')).toBe('application/json');
  });

  it('accepts a 204 reply with no body', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(createApiClient({ baseUrl }).delete('/api/events/1')).resolves.toBeUndefined();
    expect(sentRequest(fetchMock).method).toBe('DELETE');
  });
});

describe('authentication', () => {
  it('adds the token as a Bearer header', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]));

    await createApiClient({ baseUrl, getToken: () => 'abc' }).get('/api/events');

    expect(sentRequest(fetchMock).headers.get('Authorization')).toBe('Bearer abc');
  });

  it('sends no Authorization header without a token', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]));

    await createApiClient({ baseUrl, getToken: () => null }).get('/api/events');

    expect(sentRequest(fetchMock).headers.has('Authorization')).toBe(false);
  });
});

describe('errors', () => {
  const get = () => createApiClient({ baseUrl }).get('/api/events');

  it('turns the backend error body into an ApiError', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ code: 'SEATS_EXCEEDED', message: 'Only 2 seats are left' }, 409),
    );

    const error = await get().catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 409,
      code: 'SEATS_EXCEEDED',
      message: 'Only 2 seats are left',
    });
  });

  it.each([
    ['an HTML page', '<h1>Bad gateway</h1>'],
    ['JSON of another shape', '{"oops":true}'],
  ])('gives a readable ApiError when the error reply is %s', async (_name, body) => {
    fetchMock.mockResolvedValue(new Response(body, { status: 502 }));

    await expect(get()).rejects.toMatchObject({
      status: 502,
      code: 'UNKNOWN_ERROR',
      message: 'Something went wrong. Please try again.',
    });
  });

  it('gives a readable ApiError when the server cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(get()).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Cannot reach the server. Check your connection and try again.',
    });
  });
});

describe('an expired or rejected session', () => {
  const unauthorized = (code: string) => jsonResponse({ code, message: 'No' }, 401);

  async function getWith(getToken: () => string | null) {
    const onUnauthorized = vi.fn();
    const client = createApiClient({ baseUrl, getToken, onUnauthorized });
    await client.get('/api/events').catch(() => {});
    return onUnauthorized;
  }

  it('is reported on a 401', async () => {
    fetchMock.mockResolvedValue(unauthorized('UNAUTHORIZED'));

    expect(await getWith(() => 'abc')).toHaveBeenCalledOnce();
  });

  it('is not reported for a wrong password, which is also a 401', async () => {
    fetchMock.mockResolvedValue(unauthorized('INVALID_CREDENTIALS'));

    expect(await getWith(() => null)).not.toHaveBeenCalled();
  });

  it('is not reported when a newer token replaced the rejected one', async () => {
    let token = 'old';
    fetchMock.mockImplementation(async () => {
      token = 'new';
      return unauthorized('UNAUTHORIZED');
    });

    expect(await getWith(() => token)).not.toHaveBeenCalled();
  });
});
