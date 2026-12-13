import type { Booking } from '../types/booking';
import type { ApiClient } from './apiClient';

export const bookTickets = (api: ApiClient, eventId: string, tickets: number) =>
  api.post<Booking>(`/api/events/${encodeURIComponent(eventId)}/book`, { tickets });
