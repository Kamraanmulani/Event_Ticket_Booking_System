import { EventCategory } from '../domain/constants';
import { NewEvent } from '../repositories/event.repository';

// code, name, venue, category, days from now, price, seats
type Row = [string, string, string, EventCategory, number, number, number];

const ROWS: Row[] = [
  ['CON-001', 'Monsoon Rock Night', 'City Arena', 'concert', 7, 45, 250],
  ['CON-002', 'Midnight Jazz Sessions', 'Blue Note Hall', 'concert', 21, 30, 3],
  ['CON-003', 'Symphony Under the Stars', 'Riverside Park', 'concert', 45, 60, 500],
  ['CNF-001', 'Dev Summit', 'Convention Centre', 'conference', 14, 199, 300],
  ['CNF-002', 'Cloud and Data Day', 'Tech Park Auditorium', 'conference', 35, 99.5, 120],
  ['CNF-003', 'Design Leaders Forum', 'Grand Hotel', 'conference', 60, 149, 0],
  ['SPT-001', 'City Marathon', 'City Stadium', 'sports', 10, 15, 1000],
  ['SPT-002', 'Premier Cricket Final', 'National Ground', 'sports', 28, 80, 2],
  ['SPT-003', 'Open Badminton Cup', 'Indoor Sports Complex', 'sports', 50, 12.5, 180],
  ['THR-001', 'Hamlet', 'Royal Theatre', 'theatre', 5, 35, 90],
  ['THR-002', 'The Comedy of Errors', 'Little Stage', 'theatre', 18, 25, 60],
  ['THR-003', 'Improv Night', 'Black Box Studio', 'theatre', 40, 0, 40],
];

const DAY = 24 * 60 * 60 * 1000;

/** Dates are relative to "now", so a freshly seeded database always has upcoming events. */
export const sampleEvents = (now: Date): NewEvent[] =>
  ROWS.map(([code, name, venue, category, days, price, seatsAvailable]) => ({
    code,
    name,
    venue,
    category,
    dateTime: new Date(now.getTime() + days * DAY),
    price,
    seatsAvailable,
  }));
