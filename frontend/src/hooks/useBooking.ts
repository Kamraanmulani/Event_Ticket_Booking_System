import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as bookingsApi from '../services/bookingsApi';
import type { TicketEvent } from '../types/event';

/**
 * Which event is being booked, and the booking itself. Seats are reloaded after every
 * attempt: a success takes some, and a failure usually means ours were out of date.
 */
export function useBooking(reloadEvents: () => void) {
  const { api } = useAuth();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  async function book(event: TicketEvent, tickets: number) {
    try {
      await bookingsApi.bookTickets(api, event.id, tickets);
      const noun = tickets === 1 ? 'ticket' : 'tickets';
      toast.success(`Booked ${tickets} ${noun} for ${event.name}`);
    } catch (error) {
      toast.error((error as Error).message);
    }
    // Only close this event's dialog, not one opened while waiting.
    setSelectedId((current) => (current === event.id ? null : current));
    reloadEvents();
  }

  return {
    selectedId,
    open: (event: TicketEvent) => setSelectedId(event.id),
    close: () => setSelectedId(null),
    book,
  };
}
