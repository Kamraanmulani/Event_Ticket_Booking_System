import { useForm } from '../../hooks/useForm';
import type { TicketEvent } from '../../types/event';
import { validateSeatsToAdd } from '../../utils/eventForm';
import { FormError } from '../ui/FormError';
import { FormField } from '../ui/FormField';
import { Modal } from '../ui/Modal';
import { SubmitButton } from '../ui/SubmitButton';

interface AddSeatsDialogProps {
  event: TicketEvent;
  onAdd: (seats: number) => Promise<void>;
  onClose: () => void;
}

export function AddSeatsDialog({ event, onAdd, onClose }: AddSeatsDialogProps) {
  const { handleSubmit, fieldProps, serverError, isSubmitting } = useForm({
    initialValues: { seats: '' },
    validate: validateSeatsToAdd,
    onSubmit: ({ seats }) => onAdd(Number(seats)),
  });

  return (
    <Modal title="Add seats" onClose={onClose}>
      <p className="mt-1 text-muted">
        {event.name} has {event.seatsAvailable} seats available.
      </p>
      <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-5">
        <FormError message={serverError} />
        <FormField label="Seats to add" inputMode="numeric" autoFocus {...fieldProps('seats')} />
        <SubmitButton label="Add seats" busyLabel="Adding…" isBusy={isSubmitting} />
        <button
          type="button"
          onClick={onClose}
          className="w-full cursor-pointer rounded-control px-5 py-2.5 font-semibold text-brand hover:bg-brand-soft"
        >
          Close
        </button>
      </form>
    </Modal>
  );
}
