import { EventModel } from '../../src/models/event.model';

const DAY = 24 * 60 * 60 * 1000;

/** The calendar date (YYYY-MM-DD, UTC) a number of days from today. */
export const dateIn = (days: number) =>
  new Date(Date.now() + days * DAY).toISOString().slice(0, 10);

/** Noon UTC on that date, so a date-only filter has no edge effects. */
export const noonIn = (days: number) => new Date(`${dateIn(days)}T12:00:00Z`);

// name, venue, category, days from today, price
const CATALOGUE = [
  ['Rock Night', 'City Arena', 'concert', 10, 50],
  ['Hamlet (Live)', 'Royal Theatre', 'theatre', 30, 75],
  ['Jazz Evening', 'Blue Hall', 'concert', 5, 30],
  ['Rock Revival', 'City Arena', 'concert', -3, 40],
  ['Dev Summit', 'Expo Centre', 'conference', 20, 200],
  ['City Marathon', 'City Stadium', 'sports', 15, 0],
] as const;

/** Inserted out of date order, with one past event, so ordering and filtering are really tested. */
export const seedCatalogue = () =>
  EventModel.insertMany(
    CATALOGUE.map(([name, venue, category, days, price], index) => ({
      code: `EVT-${index + 1}`,
      name,
      venue,
      category,
      dateTime: noonIn(days),
      price,
      seatsAvailable: 100,
    })),
  );

/** Every upcoming event in the order the API must return them. */
export const UPCOMING = [
  'Jazz Evening',
  'Rock Night',
  'City Marathon',
  'Dev Summit',
  'Hamlet (Live)',
];
