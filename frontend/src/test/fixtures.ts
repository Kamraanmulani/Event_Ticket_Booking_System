import type { TicketEvent } from '../types/event';
import type { User } from '../types/user';

export const normalUser: User = {
  id: 'u1',
  name: 'Asha',
  email: 'asha@example.com',
  role: 'USER',
  createdAt: '2026-12-13T05:46:33.124Z',
};

export const adminUser: User = { ...normalUser, id: 'a1', name: 'Admin', role: 'ADMIN' };

export const concert: TicketEvent = {
  id: 'e1',
  code: 'CON-001',
  name: 'Indie Evening',
  venue: 'City Arena',
  category: 'concert',
  dateTime: new Date(2099, 0, 15, 18, 30).toISOString(),
  price: 750,
  seatsAvailable: 120,
};
