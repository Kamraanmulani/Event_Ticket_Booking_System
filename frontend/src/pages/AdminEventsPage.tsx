import { Link } from 'react-router';
import { AdminEventTable } from '../components/admin/AdminEventTable';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingBlock } from '../components/ui/LoadingBlock';
import { useEvents } from '../hooks/useEvents';

export function AdminEventsPage() {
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
  const { state, retry } = useEvents('');

  if (state.status === 'loading') return <LoadingBlock label="Loading events…" />;
  if (state.status === 'error') {
    return <ErrorState title="Events did not load" message={state.message} onRetry={retry} />;
  }
  if (state.data.length === 0) {
    return <EmptyState title="No upcoming events" message="Add one to start selling tickets." />;
  }
  return <AdminEventTable events={state.data} onAddSeats={() => {}} onDelete={() => {}} />;
}
