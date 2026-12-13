import { EventGrid, EventGridSkeleton } from '../components/events/EventGrid';
import { useEvents } from '../hooks/useEvents';

export function EventsPage() {
  const state = useEvents();

  return (
    <>
      <h1 className="text-4xl font-extrabold">Events</h1>
      <p className="mt-2 mb-8 text-muted">Coming up, soonest first.</p>
      {state.status === 'loading' ? <EventGridSkeleton /> : <EventGrid events={state.events} />}
    </>
  );
}
