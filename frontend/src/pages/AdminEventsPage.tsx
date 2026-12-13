import { Link } from 'react-router';
import { AddSeatsDialog } from '../components/admin/AddSeatsDialog';
import { AdminEventTable } from '../components/admin/AdminEventTable';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingBlock } from '../components/ui/LoadingBlock';
import { useEventDeletion } from '../hooks/useEventDeletion';
import { useEvents } from '../hooks/useEvents';
import { useSeatAddition } from '../hooks/useSeatAddition';
import { usePageTitle } from '../hooks/usePageTitle';

export function AdminEventsPage() {
  usePageTitle('Manage events');
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold">Manage events</h1>
          <p className="mt-2 text-muted">Upcoming events, soonest first.</p>
        </div>
        <Link
          to="/admin/events/new"
          className="rounded-control bg-brand px-5 py-2.5 font-semibold text-surface hover:bg-brand-strong"
        >
          Add event
        </Link>
      </div>
      <ManagedEvents />
    </>
  );
}

function ManagedEvents() {
  const { state, retry, reload } = useEvents('');
  const deletion = useEventDeletion(reload);
  const seating = useSeatAddition(reload);

  if (state.status === 'loading') return <LoadingBlock label="Loading events…" />;
  if (state.status === 'error') {
    return <ErrorState title="Events did not load" message={state.message} onRetry={retry} />;
  }
  const { pending } = deletion;
  const adding = seating.pending;

  return (
    <>
      {state.data.length === 0 ? (
        <EmptyState title="No upcoming events" message="Add one to start selling tickets." />
      ) : (
        <AdminEventTable events={state.data} onAddSeats={seating.ask} onDelete={deletion.ask} />
      )}
      {adding && (
        <AddSeatsDialog
          key={adding.id}
          event={adding}
          onAdd={(seats) => seating.add(adding, seats)}
          onClose={seating.dismiss}
        />
      )}
      {pending && (
        <ConfirmDialog
          key={pending.id}
          title="Delete this event?"
          confirmLabel="Delete event"
          busyLabel="Deleting…"
          cancelLabel="Keep event"
          onConfirm={() => deletion.confirm(pending)}
          onCancel={deletion.dismiss}
        >
          {pending.name} will be removed. This cannot be undone.
        </ConfirmDialog>
      )}
    </>
  );
}
