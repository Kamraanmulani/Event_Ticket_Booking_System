import { Link, useNavigate, useParams } from 'react-router';
import { EventForm } from '../components/admin/EventForm';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingBlock } from '../components/ui/LoadingBlock';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useEvents } from '../hooks/useEvents';
import * as eventsApi from '../services/eventsApi';
import type { TicketEvent } from '../types/event';
import {
  type EventFormValues,
  toEventDetails,
  toFormValues,
  validateEventDetails,
} from '../utils/eventForm';
import { usePageTitle } from '../hooks/usePageTitle';

export function EditEventPage() {
  usePageTitle('Edit event');
  return (
    <>
      <h1 className="mb-8 text-4xl font-extrabold">Edit event</h1>
      <LoadedEvent />
    </>
  );
}

/** The API has no single-event endpoint, so the event is found in the list. */
function LoadedEvent() {
  const { id } = useParams();
  const { state, retry } = useEvents('');

  if (state.status === 'loading') return <LoadingBlock label="Loading the event…" />;
  if (state.status === 'error') {
    return <ErrorState title="Event did not load" message={state.message} onRetry={retry} />;
  }
  const event = state.data.find((candidate) => candidate.id === id);
  if (!event) {
    return (
      <EmptyState title="Event not found" message="It may have started or been deleted.">
        <Link to="/admin/events" className="mt-6 inline-block font-semibold text-brand underline">
          Back to events
        </Link>
      </EmptyState>
    );
  }
  return <EditForm event={event} />;
}

function EditForm({ event }: { event: TicketEvent }) {
  const { api } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  async function save(values: EventFormValues) {
    const details = toEventDetails(values);
    await eventsApi.updateEvent(api, event.id, details);
    toast.success(`Saved ${details.name}`);
    navigate('/admin/events');
  }

  return (
    <>
      <p className="mb-5 text-muted">
        {event.seatsAvailable} seats available. Change seats with “Add seats” in the events table.
      </p>
      <EventForm
        initialValues={toFormValues(event)}
        validate={validateEventDetails}
        onSubmit={save}
        submitLabel="Save changes"
        busyLabel="Saving…"
        canSetSeats={false}
      />
    </>
  );
}
