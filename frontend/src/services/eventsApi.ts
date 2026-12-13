import type { TicketEvent } from '../types/event';
import type { ApiClient } from './apiClient';

export const listUpcoming = (api: ApiClient) => api.get<TicketEvent[]>('/api/events');
