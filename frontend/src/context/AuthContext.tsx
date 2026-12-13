import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { API_URL } from '../config';
import { createApiClient } from '../services/apiClient';
import * as authApi from '../services/authApi';
import { clearSession, loadSession, saveSession } from '../services/sessionStorage';
import type { Session, User } from '../types/user';

interface AuthValue {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);
const api = createApiClient({ baseUrl: API_URL });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(loadSession);

  const login = useCallback(async (email: string, password: string) => {
    const next = await authApi.login(api, email, password);
    saveSession(next);
    setSession(next);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ user: session?.user ?? null, login, logout }),
    [session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
