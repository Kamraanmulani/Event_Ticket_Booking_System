import { PageHeader } from '../components/layout/PageHeader';
import { Link } from 'react-router';
import { BookingList, BookingListSkeleton } from '../components/bookings/BookingList';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useCancellation } from '../hooks/useCancellation';
import { useMyBookings } from '../hooks/useMyBookings';

export function MyBookingsPage() {
  return (
    <>
      <PageHeader title="My bookings" description="Newest first." />
      <Bookings />
    </>
  );
}

function Bookings() {
  const { state, retry, reload } = useMyBookings();
  const cancellation = useCancellation(reload);

  if (state.status === 'loading') return <BookingListSkeleton />;
  if (state.status === 'error') {
    return <ErrorState title="Bookings did not load" message={state.message} onRetry={retry} />;
  }
  if (state.data.length === 0) {
    return (
      <EmptyState title="No bookings yet" message="Tickets you book will appear here.">
        <Link
          to="/events"
          className="mt-6 inline-block rounded-control bg-brand px-5 py-2.5 font-semibold text-surface hover:bg-brand-strong"
        >
          Browse events
        </Link>
      </EmptyState>
    );
  }
  const { pending } = cancellation;

  return (
    <>
      <BookingList bookings={state.data} onCancel={cancellation.ask} />
      {pending && (
        <ConfirmDialog
          key={pending.id}
          title="Cancel this booking?"
          confirmLabel="Yes, cancel booking"
          busyLabel="Cancelling…"
          cancelLabel="Keep booking"
          onConfirm={() => cancellation.confirm(pending)}
          onCancel={cancellation.dismiss}
        >
          {pending.tickets} {pending.tickets === 1 ? 'ticket' : 'tickets'} for {pending.event?.name}
          . The seats go back on sale, and this cannot be undone.
        </ConfirmDialog>
      )}
    </>
  );
}
