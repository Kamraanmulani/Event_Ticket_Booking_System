import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { saveSession } from '../services/sessionStorage';
import { normalUser } from '../test/fixtures';
import { jsonResponse, mockFetch, sentRequest } from '../test/fetchMock';
import { AuthProvider, useAuth } from './AuthContext';

const session = { token: 'abc', user: normalUser };
let fetchMock: ReturnType<typeof mockFetch>;

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
});

const renderAuth = () => renderHook(useAuth, { wrapper: AuthProvider });

describe('logging in and out', () => {
  it('starts logged out', () => {
    expect(renderAuth().result.current.user).toBeNull();
  });

  it('logs in with the email and password and remembers the session', async () => {
    fetchMock.mockResolvedValue(jsonResponse(session));
    const { result } = renderAuth();

    await act(() => result.current.login('asha@example.com', 'secret-password'));

    expect(sentRequest(fetchMock)).toMatchObject({
      url: 'http://localhost:4000/api/auth/login',
      body: '{"email":"asha@example.com","password":"secret-password"}',
    });
    expect(result.current.user).toEqual(normalUser);
    expect(Object.values({ ...localStorage }).join()).toContain('abc');
  });

  it('stays logged out and passes the error on when login fails', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' }, 401),
    );
    const { result } = renderAuth();

    await expect(result.current.login('a@b.co', 'wrong')).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
    expect(result.current.user).toBeNull();
    expect(localStorage).toHaveLength(0);
  });

  it('clears everything on logout', async () => {
    fetchMock.mockResolvedValue(jsonResponse(session));
    const { result } = renderAuth();
    await act(() => result.current.login('asha@example.com', 'secret-password'));

    act(() => result.current.logout());

    expect(result.current.user).toBeNull();
    expect(localStorage).toHaveLength(0);
  });

  it('explains a missing provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(useAuth)).toThrow('useAuth must be used inside AuthProvider');
  });
});

describe('restoring a session after a reload', () => {
  it('restores the saved user', () => {
    saveSession(session);

    expect(renderAuth().result.current.user).toEqual(normalUser);
  });

  it.each([
    ['not JSON', '{oops'],
    ['missing the token', JSON.stringify({ user: normalUser })],
    ['missing the user', JSON.stringify({ token: 'abc' })],
  ])('discards saved data that is %s', (_name, saved) => {
    localStorage.setItem('event-tickets.session', saved);

    expect(renderAuth().result.current.user).toBeNull();
    expect(localStorage).toHaveLength(0);
  });
});

describe('registering', () => {
  it('creates the account and then logs in', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(normalUser, 201))
      .mockResolvedValueOnce(jsonResponse(session));
    const { result } = renderAuth();

    await act(() => result.current.register('Asha', 'asha@example.com', 'secret-password'));

    expect(sentRequest(fetchMock)).toMatchObject({
      url: 'http://localhost:4000/api/auth/register',
      body: '{"name":"Asha","email":"asha@example.com","password":"secret-password"}',
    });
    expect(sentRequest(fetchMock, 1).url).toBe('http://localhost:4000/api/auth/login');
    expect(result.current.user).toEqual(normalUser);
  });
});

describe('calling the API while logged in', () => {
  it('sends the saved token', async () => {
    saveSession(session);
    fetchMock.mockResolvedValue(jsonResponse([]));
    const { result } = renderAuth();

    await result.current.api.get('/api/events');

    expect(sentRequest(fetchMock).headers.get('Authorization')).toBe('Bearer abc');
  });

  it('logs the user out when the API answers 401', async () => {
    saveSession(session);
    fetchMock.mockResolvedValue(
      jsonResponse({ code: 'UNAUTHORIZED', message: 'Token is invalid or has expired' }, 401),
    );
    const { result } = renderAuth();

    await act(() => result.current.api.get('/api/events').catch(() => {}));

    expect(result.current.user).toBeNull();
    expect(localStorage).toHaveLength(0);
  });
});
