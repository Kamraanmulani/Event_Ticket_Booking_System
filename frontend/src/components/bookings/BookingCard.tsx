import { useId } from 'react';
import type { MyBooking } from '../../types/booking';
import { canCancel } from '../../utils/bookingRules';
import { formatDate, formatPrice, formatTime } from '../../utils/format';

const statusStyles: Record<MyBooking['status'], { label: string; className: string }> = {
  confirmed: { label: 'Confirmed', className: 'bg-success/10 text-success' },
  cancelled: { label: 'Cancelled', className: 'bg-danger/10 text-danger' },
};

function Detail({ term, children }: { term: string; children: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{term}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}

interface BookingCardProps {
  booking: MyBooking;
  onCancel: (booking: MyBooking) => void;
}

export function BookingCard({ booking, onCancel }: BookingCardProps) {
  const headingId = useId();
  const { event } = booking;
  const status = statusStyles[booking.status];

  return (
    <article
      aria-labelledby={headingId}
      className="flex h-full flex-col overflow-hidden rounded-ticket bg-surface shadow-lift"
    >
      <div className="flex items-start justify-between gap-3 p-6">
        <h2 id={headingId} className="text-2xl font-bold leading-tight wrap-anywhere">
          {event?.name ?? 'Event no longer available'}
        </h2>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${status.className}`}>
          {status.label}
        </span>
      </div>
      <dl className="ticket-tear grid grow grid-cols-2 content-start gap-4 px-6 py-5">
        <Detail term="Tickets">{String(booking.tickets)}</Detail>
        <Detail term="Total price">{formatPrice(booking.totalPrice)}</Detail>
        <Detail term="Booked on">{formatDate(booking.bookedAt)}</Detail>
        <Detail term="Event date">
          {event ? `${formatDate(event.dateTime)} at ${formatTime(event.dateTime)}` : 'Unknown'}
        </Detail>
      </dl>
      {canCancel(booking) && (
        <div className="px-6 pb-5">
          <button
            type="button"
            onClick={() => onCancel(booking)}
            className="w-full cursor-pointer rounded-control border border-danger px-5 py-2.5 font-semibold text-danger hover:bg-danger/10"
          >
            Cancel booking
          </button>
        </div>
      )}
    </article>
  );
}
