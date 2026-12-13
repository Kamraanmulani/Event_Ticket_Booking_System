import { useNavigate } from 'react-router';
import { EventForm } from '../components/admin/EventForm';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as eventsApi from '../services/eventsApi';
import {
  emptyEventForm,
  type EventFormValues,
  toEventDetails,
  validateNewEvent,
} from '../utils/eventForm';
import { usePageTitle } from '../hooks/usePageTitle';

export function NewEventPage() {
  usePageTitle('Add event');
  const { api } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  async function create(values: EventFormValues) {
    const event = { ...toEventDetails(values), seatsAvailable: Number(values.seatsAvailable) };
    await eventsApi.createEvent(api, event);
    toast.success(`Created ${event.name}`);
    navigate('/admin/events');
  }

  return (
    <>
      <h1 className="mb-8 text-4xl font-extrabold">Add event</h1>
      <EventForm
        initialValues={emptyEventForm}
        validate={validateNewEvent}
        onSubmit={create}
        submitLabel="Create event"
        busyLabel="Creating…"
        canSetSeats
      />
    </>
  );
}
