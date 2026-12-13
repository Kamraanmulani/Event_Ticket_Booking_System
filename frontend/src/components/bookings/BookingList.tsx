import type { MyBooking } from '../../types/booking';
import { BookingCard } from './BookingCard';

const gridClass = 'grid gap-6 md:grid-cols-2 lg:grid-cols-3';

interface BookingListProps {
  bookings: MyBooking[];
  onCancel: (booking: MyBooking) => void;
}

export function BookingList({ bookings, onCancel }: BookingListProps) {
  return (
    <ul aria-label="Your bookings" className={gridClass}>
      {bookings.map((booking) => (
        <li key={booking.id}>
          <BookingCard booking={booking} onCancel={onCancel} />
        </li>
      ))}
    </ul>
  );
}

export function BookingListSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading your bookings…</span>
      <div aria-hidden="true" className={gridClass}>
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-72 rounded-ticket bg-line motion-safe:animate-pulse" />
        ))}
      </div>
    </div>
  );
}
