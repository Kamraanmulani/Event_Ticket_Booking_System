import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as eventsApi from '../services/eventsApi';
import type { TicketEvent } from '../types/event';
import { focusMainContent } from '../utils/focus';

/** Which event the admin is being asked about, and the deleting itself. */
export function useEventDeletion(reloadEvents: () => void) {
  const { api } = useAuth();
  const toast = useToast();
  const [pending, setPending] = useState<TicketEvent | null>(null);

  async function confirm(event: TicketEvent) {
    try {
      await eventsApi.deleteEvent(api, event.id);
      toast.success(`Deleted ${event.name}`);
      focusMainContent();
    } catch (error) {
      toast.error((error as Error).message);
    }
    setPending((current) => (current?.id === event.id ? null : current));
    reloadEvents();
  }

  return { pending, ask: setPending, dismiss: () => setPending(null), confirm };
}
