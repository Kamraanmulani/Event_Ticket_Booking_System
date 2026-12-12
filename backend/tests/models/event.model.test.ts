import { EventModel } from '../../src/models/event.model';

const validEvent = {
  code: 'RCK-001',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  dateTime: new Date('2030-01-01T18:00:00Z'),
  price: 49.5,
  seatsAvailable: 100,
};

describe('Event model', () => {
  it('stores the event and sets createdAt and updatedAt', async () => {
    const event = await EventModel.create(validEvent);

    expect(event.code).toBe('RCK-001');
    expect(event.createdAt).toBeInstanceOf(Date);
    expect(event.updatedAt).toBeInstanceOf(Date);
  });

  it('rejects a second event with the same code (unique index is built)', async () => {
    await EventModel.create(validEvent);

    await expect(EventModel.create({ ...validEvent, name: 'Copy' })).rejects.toMatchObject({
      code: 11000,
    });
  });

  it.each(['concert', 'conference', 'sports', 'theatre'])(
    'accepts category %s',
    async (category) => {
      await expect(EventModel.create({ ...validEvent, category })).resolves.toBeDefined();
    },
  );

  it('rejects an unknown category', async () => {
    await expect(EventModel.create({ ...validEvent, category: 'party' })).rejects.toThrow();
  });

  it('rejects a negative price and negative or fractional seats', async () => {
    await expect(EventModel.create({ ...validEvent, price: -1 })).rejects.toThrow();
    await expect(EventModel.create({ ...validEvent, seatsAvailable: -1 })).rejects.toThrow();
    await expect(EventModel.create({ ...validEvent, seatsAvailable: 1.5 })).rejects.toThrow();
  });
});
