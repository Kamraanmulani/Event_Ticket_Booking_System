import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as eventsApi from '../services/eventsApi';
import type { TicketEvent } from '../types/event';

type Outcome = { status: 'ready'; events: TicketEvent[] } | { status: 'error'; message: string };
type EventsState = Outcome | { status: 'loading' };

export function useEvents() {
  const { api } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ attempt: number; outcome: Outcome }>();

  useEffect(() => {
    let isCurrent = true;
    const settle = (outcome: Outcome) => {
      if (isCurrent) setResult({ attempt, outcome });
    };
    eventsApi.listUpcoming(api).then(
      (events) => settle({ status: 'ready', events }),
      (error: Error) => settle({ status: 'error', message: error.message }),
    );
    return () => {
      isCurrent = false;
    };
  }, [api, attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  // A result from an earlier attempt means the latest one is still loading.
  const state: EventsState = result?.attempt === attempt ? result.outcome : { status: 'loading' };

  return { state, retry };
}
