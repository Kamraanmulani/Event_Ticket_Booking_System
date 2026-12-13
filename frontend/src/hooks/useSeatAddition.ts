import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as eventsApi from '../services/eventsApi';
import type { TicketEvent } from '../types/event';

/** Which event is getting seats, and the adding itself. A refusal is left to the dialog. */
export function useSeatAddition(reloadEvents: () => void) {
  const { api } = useAuth();
  const toast = useToast();
  const [pending, setPending] = useState<TicketEvent | null>(null);

  async function add(event: TicketEvent, seats: number) {
    await eventsApi.addSeats(api, event.id, seats);
    toast.success(`Added ${seats} ${seats === 1 ? 'seat' : 'seats'} to ${event.name}`);
    setPending((current) => (current?.id === event.id ? null : current));
    reloadEvents();
  }

  return { pending, ask: setPending, dismiss: () => setPending(null), add };
}
