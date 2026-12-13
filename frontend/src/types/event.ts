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
