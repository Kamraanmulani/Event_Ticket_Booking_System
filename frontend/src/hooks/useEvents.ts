import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as eventsApi from '../services/eventsApi';
import type { TicketEvent } from '../types/event';

type Outcome = { status: 'ready'; events: TicketEvent[] } | { status: 'error'; message: string };
type EventsState = Outcome | { status: 'loading' };

export function useEvents(query: string) {
  const { api } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ request: string; outcome: Outcome }>();
  const request = `${attempt}?${query}`;

  useEffect(() => {
    let isCurrent = true;
    const settle = (outcome: Outcome) => {
      if (isCurrent) setResult({ request, outcome });
    };
    eventsApi.listEvents(api, query).then(
      (events) => settle({ status: 'ready', events }),
      (error: Error) => settle({ status: 'error', message: error.message }),
    );
    return () => {
      isCurrent = false;
    };
  }, [api, query, request]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  // A result for an earlier search or attempt means the latest one is still loading.
  const state: EventsState = result?.request === request ? result.outcome : { status: 'loading' };

  return { state, retry };
}
