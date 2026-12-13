const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

/** A valid create-event request body, dated in the future so tests do not expire. */
export const eventInput = () => ({
  code: 'RCK-001',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert' as const,
  dateTime: new Date(Date.now() + ONE_WEEK).toISOString(),
  price: 49.5,
  seatsAvailable: 100,
});
