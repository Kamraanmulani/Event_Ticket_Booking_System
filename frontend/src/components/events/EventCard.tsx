import { useId } from 'react';
import type { TicketEvent } from '../../types/event';
import { bookingBlocker } from '../../utils/bookingRules';
import { formatDate, formatPrice, formatTime } from '../../utils/format';
import { type SeatStatus, seatStatus } from '../../utils/seats';
import { CategoryBadge } from './CategoryBadge';

const seatStyles: Record<SeatStatus['level'], string> = {
  'sold-out': 'rounded-full bg-danger px-3 py-1 text-surface font-semibold',
  few: 'rounded-full bg-accent px-3 py-1 text-ink font-semibold',
  available: 'text-muted',
};

interface EventCardProps {
  event: TicketEvent;
  onBook: (event: TicketEvent) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const headingId = useId();
  const reasonId = useId();
  const blocker = bookingBlocker(event);
  const seats = seatStatus(event.seatsAvailable);

  return (
    <article
      aria-labelledby={headingId}
      className="flex h-full flex-col overflow-hidden rounded-ticket bg-surface shadow-lift"
    >
      <div className="flex grow flex-col items-start gap-3 p-6">
        <CategoryBadge category={event.category} />
        <h2 id={headingId} className="text-2xl font-bold leading-tight wrap-anywhere">
          {event.name}
        </h2>
        <p className="mt-auto text-muted wrap-anywhere">{event.venue}</p>
        <p className="font-semibold">
          <time dateTime={event.dateTime}>
            {formatDate(event.dateTime)} at {formatTime(event.dateTime)}
          </time>
        </p>
      </div>
      <div className="ticket-tear flex items-center justify-between gap-3 px-6 py-4">
        <p className="font-display text-2xl font-extrabold">{formatPrice(event.price)}</p>
        <p className={`text-sm ${seatStyles[seats.level]}`}>{seats.label}</p>
      </div>
      <div className="px-6 pb-5">
        <button
          type="button"
          disabled={Boolean(blocker)}
          aria-describedby={blocker ? reasonId : undefined}
          onClick={() => onBook(event)}
          className="w-full cursor-pointer rounded-control bg-brand px-5 py-2.5 font-semibold text-surface hover:bg-brand-strong disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
        >
          Book tickets
        </button>
        {blocker && (
          <p id={reasonId} className="mt-2 text-center text-sm text-muted">
            {blocker}
          </p>
        )}
      </div>
    </article>
  );
}
