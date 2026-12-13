import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as eventsApi from '../services/eventsApi';
import type { TicketEvent } from '../types/event';

type EventsState = { status: 'loading' } | { status: 'ready'; events: TicketEvent[] };

export function useEvents(): EventsState {
  const { api } = useAuth();
  const [state, setState] = useState<EventsState>({ status: 'loading' });

  useEffect(() => {
    let isCurrent = true;
    eventsApi.listUpcoming(api).then((events) => {
      if (isCurrent) setState({ status: 'ready', events });
    });
    return () => {
      isCurrent = false;
    };
  }, [api]);

  return state;
}
