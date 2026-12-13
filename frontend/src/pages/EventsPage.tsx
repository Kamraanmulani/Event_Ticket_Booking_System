import { useSearchParams } from 'react-router';
import { EventGrid, EventGridSkeleton } from '../components/events/EventGrid';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useEvents } from '../hooks/useEvents';
import { filterProblem, readFilters, toSearchQuery } from '../utils/eventQuery';

export function EventsPage() {
  const [params] = useSearchParams();
  const filters = readFilters(params);
  const problem = filterProblem(filters);

  return (
    <>
      <h1 className="text-4xl font-extrabold">Events</h1>
      <p className="mt-2 mb-8 text-muted">Coming up, soonest first.</p>
      {problem ? (
        <EmptyState title="Check your filters" message={problem} />
      ) : (
        <EventResults query={toSearchQuery(filters)} />
      )}
    </>
  );
}

function EventResults({ query }: { query: string }) {
  const { state, retry } = useEvents(query);

  if (state.status === 'loading') return <EventGridSkeleton />;
  if (state.status === 'error') {
    return <ErrorState title="Events did not load" message={state.message} onRetry={retry} />;
  }
  if (state.events.length === 0) {
    return query ? (
      <EmptyState title="No events match your filters" message="Try removing a filter." />
    ) : (
      <EmptyState title="No upcoming events" message="New events will appear here." />
    );
  }
  return <EventGrid events={state.events} />;
}
