import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as eventsApi from '../services/eventsApi';
import type { TicketEvent } from '../types/event';

type Outcome = { status: 'ready'; events: TicketEvent[] } | { status: 'error'; message: string };
type EventsState = Outcome | { status: 'loading' };

export function useEvents(query: string) {
  const { api } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ query: string; outcome: Outcome }>();

  useEffect(() => {
    let isCurrent = true;
    const settle = (outcome: Outcome) => {
      if (!isCurrent) return;
      setResult((previous) => {
        // A failed reload keeps the list the user already has.
        const keep =
          outcome.status === 'error' &&
          previous?.query === query &&
          previous.outcome.status === 'ready';
        return keep ? previous : { query, outcome };
      });
    };
    eventsApi.listEvents(api, query).then(
      (events) => settle({ status: 'ready', events }),
      (error: Error) => settle({ status: 'error', message: error.message }),
    );
    return () => {
      isCurrent = false;
    };
  }, [api, query, attempt]);

  /** Fetches again, leaving what is on screen until the new list arrives. */
  const reload = useCallback(() => setAttempt((current) => current + 1), []);

  /** Fetches again from a blank slate, so the loading state shows. */
  const retry = useCallback(() => {
    setResult(undefined);
    reload();
  }, [reload]);

  // A result for an earlier search means the latest one is still loading.
  const state: EventsState = result?.query === query ? result.outcome : { status: 'loading' };

  return { state, retry, reload };
}
