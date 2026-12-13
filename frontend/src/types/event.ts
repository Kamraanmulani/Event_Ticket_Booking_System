export type Category = 'concert' | 'conference' | 'sports' | 'theatre';

/** Named to avoid a clash with the DOM's own Event. */
export interface TicketEvent {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: Category;
  dateTime: string;
  price: number;
  seatsAvailable: number;
}

/** What creating or updating an event sends. Seats are set only when creating. */
export type EventDetails = Pick<
  TicketEvent,
  'code' | 'name' | 'venue' | 'category' | 'dateTime' | 'price'
>;
export type NewEvent = EventDetails & Pick<TicketEvent, 'seatsAvailable'>;
