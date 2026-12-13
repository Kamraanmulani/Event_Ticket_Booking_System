import { useCallback, useEffect, useState } from 'react';

export type ResourceState<Data> =
  { status: 'loading' } | { status: 'ready'; data: Data } | { status: 'error'; message: string };

type Outcome<Data> = Exclude<ResourceState<Data>, { status: 'loading' }>;

/**
 * Loads something from the server. `key` names what is wanted, so a new key loads again;
 * `load` must change only when the key or the logged in user does.
 */
export function useResource<Data>(key: string, load: () => Promise<Data>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; outcome: Outcome<Data> }>();

  useEffect(() => {
    let isCurrent = true;
    const settle = (outcome: Outcome<Data>) => {
      if (!isCurrent) return;
      setResult((previous) => {
        // A failed reload keeps the data the user already has.
        const keep =
          outcome.status === 'error' &&
          previous?.key === key &&
          previous.outcome.status === 'ready';
        return keep ? previous : { key, outcome };
      });
    };
    load().then(
      (data) => settle({ status: 'ready', data }),
      (error: Error) => settle({ status: 'error', message: error.message }),
    );
    return () => {
      isCurrent = false;
    };
  }, [key, load, attempt]);

  /** Fetches again, leaving what is on screen until the new data arrives. */
  const reload = useCallback(() => setAttempt((current) => current + 1), []);

  /** Fetches again from a blank slate, so the loading state shows. */
  const retry = useCallback(() => {
    setResult(undefined);
    reload();
  }, [reload]);

  // A result for an earlier key means the latest one is still loading.
  const state: ResourceState<Data> = result?.key === key ? result.outcome : { status: 'loading' };

  return { state, retry, reload };
}
