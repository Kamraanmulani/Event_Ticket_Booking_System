import { PageHeader } from '../components/layout/PageHeader';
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

export function NewEventPage() {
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
      <PageHeader title="Add event" />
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
