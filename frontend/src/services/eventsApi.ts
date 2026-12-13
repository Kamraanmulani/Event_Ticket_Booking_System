import type { EventDetails, NewEvent, TicketEvent } from '../types/event';
import type { ApiClient } from './apiClient';

/** Upcoming events: all of them, or those matching a search query string. */
export const listEvents = (api: ApiClient, query: string) =>
  api.get<TicketEvent[]>(query ? `/api/events/search?${query}` : '/api/events');

const eventPath = (id: string) => `/api/events/${encodeURIComponent(id)}`;

export const deleteEvent = (api: ApiClient, id: string) => api.delete(eventPath(id));

export const addSeats = (api: ApiClient, id: string, seats: number) =>
  api.post<TicketEvent>(`${eventPath(id)}/add-seats`, { seats });

export const createEvent = (api: ApiClient, event: NewEvent) =>
  api.post<TicketEvent>('/api/events', event);

export const updateEvent = (api: ApiClient, id: string, event: EventDetails) =>
  api.put<TicketEvent>(eventPath(id), event);
