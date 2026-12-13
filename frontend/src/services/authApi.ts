import type { Session } from '../types/user';
import type { ApiClient } from './apiClient';

export const login = (api: ApiClient, email: string, password: string) =>
  api.post<Session>('/api/auth/login', { email, password });
