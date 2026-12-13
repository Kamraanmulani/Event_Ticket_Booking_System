import { useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import * as eventsApi from '../services/eventsApi';
import { useResource } from './useResource';

export function useEvents(query: string) {
  const { api } = useAuth();
  const load = useCallback(() => eventsApi.listEvents(api, query), [api, query]);

  return useResource(query, load);
}
