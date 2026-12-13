import type { Booking, MyBooking } from '../types/booking';
import type { ApiClient } from './apiClient';

export const bookTickets = (api: ApiClient, eventId: string, tickets: number) =>
  api.post<Booking>(`/api/events/${encodeURIComponent(eventId)}/book`, { tickets });

export const listMine = (api: ApiClient) => api.get<MyBooking[]>('/api/bookings/me');

export const cancelBooking = (api: ApiClient, bookingId: string) =>
  api.post<Booking>(`/api/bookings/${encodeURIComponent(bookingId)}/cancel`);
