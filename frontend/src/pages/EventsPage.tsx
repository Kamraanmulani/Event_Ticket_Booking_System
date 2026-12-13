import { PageHeader } from '../components/layout/PageHeader';
import { BookingModal } from '../components/events/BookingModal';
import { EventFilters } from '../components/events/EventFilters';
import { EventGrid, EventGridSkeleton } from '../components/events/EventGrid';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useBooking } from '../hooks/useBooking';
import { useEventFilters } from '../hooks/useEventFilters';
import { useEvents } from '../hooks/useEvents';
import { filterProblem, toSearchQuery } from '../utils/eventQuery';

export function EventsPage() {
  const { filters, setFilter, clearFilters, clearCount } = useEventFilters();
  const problem = filterProblem(filters);

  return (
    <>
      <PageHeader title="Events" description="Coming up, soonest first." />
      <EventFilters
        key={clearCount}
        filters={filters}
        onChange={setFilter}
        onClear={clearFilters}
        focusSearch={clearCount > 0}
      />
      {problem ? (
        <EmptyState title="Check your filters" message={problem} />
      ) : (
        <EventResults query={toSearchQuery(filters)} />
      )}
    </>
  );
}

function EventResults({ query }: { query: string }) {
  const { state, retry, reload } = useEvents(query);
  const booking = useBooking(reload);

  if (state.status === 'loading') return <EventGridSkeleton />;
  if (state.status === 'error') {
    return <ErrorState title="Events did not load" message={state.message} onRetry={retry} />;
  }
  if (state.data.length === 0) {
    return query ? (
      <EmptyState title="No events match your filters" message="Try removing a filter." />
    ) : (
      <EmptyState title="No upcoming events" message="New events will appear here." />
    );
  }
  const selected = state.data.find((event) => event.id === booking.selectedId);

  return (
    <>
      <EventGrid events={state.data} onBook={booking.open} />
      {selected && (
        <BookingModal
          key={selected.id}
          event={selected}
          onConfirm={(tickets) => booking.book(selected, tickets)}
          onClose={booking.close}
        />
      )}
    </>
  );
}
