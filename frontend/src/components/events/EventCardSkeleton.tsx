const bar = 'rounded-control bg-line motion-safe:animate-pulse';

/** The outline of an EventCard, so the page does not jump when the real ones arrive. */
export function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-ticket bg-surface shadow-lift">
      <div className="space-y-4 p-6">
        <div className={`${bar} h-7 w-24`} />
        <div className={`${bar} h-8 w-3/4`} />
        <div className={`${bar} h-5 w-1/2`} />
        <div className={`${bar} h-5 w-2/3`} />
      </div>
      <div className="ticket-tear flex justify-between px-6 py-4">
        <div className={`${bar} h-8 w-20`} />
        <div className={`${bar} h-6 w-28`} />
      </div>
    </div>
  );
}
