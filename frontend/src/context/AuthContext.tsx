import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { API_URL } from '../config';
import { type ApiClient, createApiClient } from '../services/apiClient';
import * as authApi from '../services/authApi';
import { clearSession, loadSession, saveSession } from '../services/sessionStorage';
import type { Session, User } from '../types/user';

interface AuthValue {
  user: User | null;
  /** Sends the user's token; a rejected token logs them out. */
  api: ApiClient;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(loadSession);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  // The token is read from storage per request, so the client never holds a stale one.
  const api = useMemo(
    () =>
      createApiClient({
        baseUrl: API_URL,
        getToken: () => loadSession()?.token ?? null,
        onUnauthorized: logout,
      }),
    [logout],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const next = await authApi.login(api, email, password);
      saveSession(next);
      setSession(next);
    },
    [api],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      await authApi.register(api, name, email, password);
      await login(email, password);
    },
    [api, login],
  );

  const value = useMemo(
    () => ({ user: session?.user ?? null, api, login, register, logout }),
    [session, api, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
