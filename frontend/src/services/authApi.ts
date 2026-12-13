import type { Session, User } from '../types/user';
import type { ApiClient } from './apiClient';

export const login = (api: ApiClient, email: string, password: string) =>
  api.post<Session>('/api/auth/login', { email, password });

export const register = (api: ApiClient, name: string, email: string, password: string) =>
  api.post<User>('/api/auth/register', { name, email, password });
