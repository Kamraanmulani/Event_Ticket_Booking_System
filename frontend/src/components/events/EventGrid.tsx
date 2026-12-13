import type { ReactNode } from 'react';
import type { TicketEvent } from '../../types/event';
import { EventCard } from './EventCard';
import { EventCardSkeleton } from './EventCardSkeleton';

const gridClass = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';

export function EventGrid({ events }: { events: TicketEvent[] }) {
  return (
    <ul aria-label="Upcoming events" className={gridClass}>
      {events.map((event) => (
        <li key={event.id}>
          <EventCard event={event} />
        </li>
      ))}
    </ul>
  );
}

export function EventGridSkeleton() {
  const placeholders: ReactNode[] = Array.from({ length: 6 }, (_, index) => (
    <EventCardSkeleton key={index} />
  ));

  return (
    <div role="status">
      <span className="sr-only">Loading events…</span>
      <div aria-hidden="true" className={gridClass}>
        {placeholders}
      </div>
    </div>
  );
}
