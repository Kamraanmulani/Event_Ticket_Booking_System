import request from 'supertest';
import { createApp } from '../../src/app';
import { bearer } from '../helpers/auth';
import { UPCOMING, dateIn, noonIn, seedCatalogue } from '../helpers/catalogue';

const search = (query: string) =>
  request(createApp()).get(`/api/events/search?${query}`).set('Authorization', bearer('USER'));

const namesFor = async (query: string) => {
  const response = await search(query);
  expect(response.status).toBe(200);
  return response.body.map((event: { name: string }) => event.name);
};

describe('GET /api/events/search', () => {
  beforeEach(async () => {
    await seedCatalogue();
  });

  it('returns every upcoming event, earliest first, when there are no filters', async () => {
    await expect(namesFor('')).resolves.toEqual(UPCOMING);
  });

  it('treats empty parameters as not given', async () => {
    await expect(namesFor('q=&venue=&category=&from=&to=&minPrice=&maxPrice=')).resolves.toEqual(
      UPCOMING,
    );
  });

  it.each([
    ['part of the name in any case', 'q=roCK', ['Rock Night']],
    ['a name containing regex characters', 'q=(live)', ['Hamlet (Live)']],
    ['regex wildcards as plain text', 'q=.*', []],
    ['part of the venue in any case', 'venue=city', ['Rock Night', 'City Marathon']],
    ['category', 'category=concert', ['Jazz Evening', 'Rock Night']],
    [
      'a start date, including that day',
      `from=${dateIn(15)}`,
      ['City Marathon', 'Dev Summit', 'Hamlet (Live)'],
    ],
    [
      'an end date, including that day',
      `to=${dateIn(15)}`,
      ['Jazz Evening', 'Rock Night', 'City Marathon'],
    ],
    [
      'exact date-times',
      `from=${noonIn(10).toISOString()}&to=${noonIn(20).toISOString()}`,
      ['Rock Night', 'City Marathon', 'Dev Summit'],
    ],
    ['minimum price', 'minPrice=75', ['Dev Summit', 'Hamlet (Live)']],
    ['maximum price', 'maxPrice=30', ['Jazz Evening', 'City Marathon']],
    ['a price range', 'minPrice=30&maxPrice=50', ['Jazz Evening', 'Rock Night']],
  ])('filters by %s', async (_case, query, expected) => {
    await expect(namesFor(query)).resolves.toEqual(expected);
  });

  it('combines filters with AND', async () => {
    await expect(namesFor('category=concert&venue=arena&maxPrice=60')).resolves.toEqual([
      'Rock Night',
    ]);
    await expect(namesFor('q=rock&category=sports')).resolves.toEqual([]);
  });

  it('never returns past events, even when the date range reaches back to them', async () => {
    await expect(namesFor(`from=${dateIn(-30)}&q=revival`)).resolves.toEqual([]);
  });

  it.each([
    ['minPrice is above maxPrice', 'minPrice=50&maxPrice=10'],
    ['from is after to', `from=${dateIn(20)}&to=${dateIn(10)}`],
    ['from is not a date', 'from=soon'],
    ['to is an impossible date', 'to=2030-02-30'],
    ['minPrice is not a number', 'minPrice=cheap'],
    ['maxPrice is negative', 'maxPrice=-1'],
    ['category is unknown', 'category=party'],
    ['a parameter is repeated', 'q=rock&q=jazz'],
    ['a parameter name is unknown', 'catgory=concert'],
  ])('returns 400 when %s', async (_case, query) => {
    const response = await search(query);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'VALIDATION_ERROR', message: expect.any(String) });
  });

  it('returns 401 without a token', async () => {
    const response = await request(createApp()).get('/api/events/search');

    expect(response.status).toBe(401);
  });
});
