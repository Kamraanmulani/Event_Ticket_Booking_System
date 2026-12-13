import { Link } from 'react-router';
import type { TicketEvent } from '../../types/event';
import { CATEGORY_LABELS } from '../../utils/categories';
import { formatDate, formatPrice, formatTime } from '../../utils/format';

interface AdminEventTableProps {
  events: TicketEvent[];
  onAddSeats: (event: TicketEvent) => void;
  onDelete: (event: TicketEvent) => void;
}

const actionClass = 'cursor-pointer rounded-control px-2.5 py-1.5 font-semibold';
const columns = ['Code', 'Name', 'Category', 'Date and time', 'Price', 'Seats', 'Actions'];

export function AdminEventTable({ events, onAddSeats, onDelete }: AdminEventTableProps) {
  return (
    // Focusable, so the keyboard can scroll the table sideways on a narrow screen.
    <div
      role="region"
      aria-label="Events table"
      tabIndex={0}
      className="relative overflow-x-auto rounded-ticket bg-surface shadow-lift"
    >
      <table className="w-full text-left text-sm">
        <thead className="border-b-2 border-line">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 font-semibold text-muted">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {events.map((event) => (
            <tr key={event.id}>
              <td className="whitespace-nowrap px-4 py-3">{event.code}</td>
              <th scope="row" className="min-w-48 px-4 py-3 font-semibold">
                {event.name}
                <span className="block font-normal text-muted">{event.venue}</span>
              </th>
              <td className="px-4 py-3">{CATEGORY_LABELS[event.category]}</td>
              <td className="whitespace-nowrap px-4 py-3">
                {formatDate(event.dateTime)}
                <span className="block text-muted">{formatTime(event.dateTime)}</span>
              </td>
              <td className="px-4 py-3">{formatPrice(event.price)}</td>
              <td className="px-4 py-3">{event.seatsAvailable}</td>
              <td className="whitespace-nowrap px-4 py-3">
                <Link
                  to={`/admin/events/${event.id}/edit`}
                  className={`${actionClass} text-brand hover:bg-brand-soft`}
                >
                  Edit <span className="sr-only">{event.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => onAddSeats(event)}
                  className={`${actionClass} text-brand hover:bg-brand-soft`}
                >
                  Add seats <span className="sr-only">to {event.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(event)}
                  className={`${actionClass} text-danger hover:bg-danger/10`}
                >
                  Delete <span className="sr-only">{event.name}</span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
