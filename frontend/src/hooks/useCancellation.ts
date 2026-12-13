import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as bookingsApi from '../services/bookingsApi';
import type { MyBooking } from '../types/booking';
import { focusMainContent } from '../utils/focus';

/**
 * Which booking the user is being asked about, and the cancelling itself. The list is
 * reloaded after every attempt, because a refusal usually means ours was out of date.
 */
export function useCancellation(reloadBookings: () => void) {
  const { api } = useAuth();
  const toast = useToast();
  const [pending, setPending] = useState<MyBooking | null>(null);

  async function confirm(booking: MyBooking) {
    try {
      await bookingsApi.cancelBooking(api, booking.id);
      toast.success(`Booking cancelled for ${booking.event?.name ?? 'the event'}`);
      focusMainContent();
    } catch (error) {
      toast.error((error as Error).message);
    }
    setPending((current) => (current?.id === booking.id ? null : current));
    reloadBookings();
  }

  return { pending, ask: setPending, dismiss: () => setPending(null), confirm };
}
