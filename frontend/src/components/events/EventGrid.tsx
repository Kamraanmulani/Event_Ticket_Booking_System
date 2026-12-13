import type { TicketEvent } from '../../types/event';
import { EventCard } from './EventCard';
import { EventCardSkeleton } from './EventCardSkeleton';

const gridClass = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';

interface EventGridProps {
  events: TicketEvent[];
  onBook: (event: TicketEvent) => void;
}

export function EventGrid({ events, onBook }: EventGridProps) {
  return (
    <ul aria-label="Upcoming events" className={gridClass}>
      {events.map((event) => (
        <li key={event.id}>
          <EventCard event={event} onBook={onBook} />
        </li>
      ))}
    </ul>
  );
}

export function EventGridSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading events…</span>
      <div aria-hidden="true" className={gridClass}>
        {Array.from({ length: 6 }, (_, index) => (
          <EventCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
