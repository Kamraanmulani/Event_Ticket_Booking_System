import { beforeEach, describe, expect, it } from 'vitest';
import { jsonResponse, mockFetch, sentRequest } from '../test/fetchMock';
import { createApiClient } from './apiClient';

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
