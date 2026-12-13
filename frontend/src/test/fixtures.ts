import type { User } from '../types/user';

export const normalUser: User = {
  id: 'u1',
  name: 'Asha',
  email: 'asha@example.com',
  role: 'USER',
  createdAt: '2026-12-13T05:46:33.124Z',
};

export const adminUser: User = { ...normalUser, id: 'a1', name: 'Admin', role: 'ADMIN' };
