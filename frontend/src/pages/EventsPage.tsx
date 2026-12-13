import { EventGrid, EventGridSkeleton } from '../components/events/EventGrid';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useEvents } from '../hooks/useEvents';

export function EventsPage() {
  return (
    <>
      <h1 className="text-4xl font-extrabold">Events</h1>
      <p className="mt-2 mb-8 text-muted">Coming up, soonest first.</p>
      <UpcomingEvents />
    </>
  );
}

function UpcomingEvents() {
  const { state, retry } = useEvents();

  if (state.status === 'loading') return <EventGridSkeleton />;
  if (state.status === 'error') {
    return <ErrorState title="Events did not load" message={state.message} onRetry={retry} />;
  }
  if (state.events.length === 0) {
    return <EmptyState title="No upcoming events" message="New events will appear here." />;
  }
  return <EventGrid events={state.events} />;
}
