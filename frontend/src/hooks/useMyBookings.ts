import { useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import * as bookingsApi from '../services/bookingsApi';
import { useResource } from './useResource';

export function useMyBookings() {
  const { api } = useAuth();
  const load = useCallback(() => bookingsApi.listMine(api), [api]);

  return useResource('my-bookings', load);
}
