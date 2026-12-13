import { Link } from 'react-router';
import { useForm } from '../../hooks/useForm';
import type { EventFormValues } from '../../utils/eventForm';
import type { FieldErrors } from '../../utils/validation';
import { CategorySelect } from '../events/CategorySelect';
import { FormError } from '../ui/FormError';
import { FormField } from '../ui/FormField';
import { SubmitButton } from '../ui/SubmitButton';

interface EventFormProps {
  initialValues: EventFormValues;
  validate: (values: EventFormValues) => FieldErrors<EventFormValues>;
  onSubmit: (values: EventFormValues) => Promise<void>;
  submitLabel: string;
  busyLabel: string;
  /** Seats are set once, when the event is created. */
  canSetSeats: boolean;
}

export function EventForm(props: EventFormProps) {
  const { handleSubmit, fieldProps, serverError, isSubmitting } = useForm({
    initialValues: props.initialValues,
    validate: props.validate,
    onSubmit: props.onSubmit,
    errorFields: { EVENT_CODE_TAKEN: 'code' },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-ticket bg-surface p-6 shadow-lift sm:p-8"
    >
      <FormError message={serverError} />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Event code" autoComplete="off" {...fieldProps('code')} />
        <FormField label="Name" {...fieldProps('name')} />
        <FormField label="Venue" {...fieldProps('venue')} />
        <CategorySelect emptyLabel="Choose a category" {...fieldProps('category')} />
        <FormField label="Date and time" type="datetime-local" {...fieldProps('dateTime')} />
        <FormField label="Ticket price" inputMode="decimal" {...fieldProps('price')} />
        {props.canSetSeats && (
          <FormField label="Seats" inputMode="numeric" {...fieldProps('seatsAvailable')} />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-48">
          <SubmitButton
            label={props.submitLabel}
            busyLabel={props.busyLabel}
            isBusy={isSubmitting}
          />
        </div>
        <Link
          to="/admin/events"
          className="rounded-control px-5 py-2.5 font-semibold text-brand hover:bg-brand-soft"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
