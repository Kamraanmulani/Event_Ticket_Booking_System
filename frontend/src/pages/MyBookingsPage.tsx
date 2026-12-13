import { Link } from 'react-router';
import { BookingList, BookingListSkeleton } from '../components/bookings/BookingList';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useMyBookings } from '../hooks/useMyBookings';

export function MyBookingsPage() {
  return (
    <>
      <h1 className="text-4xl font-extrabold">My bookings</h1>
      <p className="mt-2 mb-8 text-muted">Newest first.</p>
      <Bookings />
    </>
  );
}

function Bookings() {
  const { state, retry } = useMyBookings();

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
  return <BookingList bookings={state.data} onCancel={() => {}} />;
}
