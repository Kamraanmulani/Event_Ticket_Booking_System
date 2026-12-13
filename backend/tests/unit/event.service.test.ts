import { ConflictError, NotFoundError, ValidationError } from '../../src/errors/app-error';
import { BookingRepository } from '../../src/repositories/booking.repository';
import { EventRepository, NewEvent, StoredEvent } from '../../src/repositories/event.repository';
import { EventService } from '../../src/services/event.service';

class FakeEventRepository implements EventRepository {
  readonly events: StoredEvent[] = [];

  async findByCode(code: string) {
    return this.events.find((event) => event.code === code) ?? null;
  }

  async findById(id: string) {
    return this.events.find((event) => event.id === id) ?? null;
  }

  async update(id: string, details: Partial<NewEvent>) {
    const event = await this.findById(id);
    return event && Object.assign(event, details);
  }

  seatsTaken = false;

  async delete(id: string) {
    if (this.seatsTaken) return false;
    const index = this.events.findIndex((event) => event.id === id);
    if (index >= 0) this.events.splice(index, 1);
    return true;
  }

  async find() {
    return this.events;
  }

  async addSeats(id: string, seats: number) {
    const event = await this.findById(id);
    return event && Object.assign(event, { seatsAvailable: event.seatsAvailable + seats });
  }

  async create(event: NewEvent) {
    const stored = { ...event, id: '1', createdAt: new Date(), updatedAt: new Date() };
    this.events.push(stored);
    return stored;
  }
}

const NOW = new Date('2030-01-01T12:00:00Z');
const bookingsWith = (confirmed: boolean): BookingRepository => ({
  hasConfirmedForEvent: async () => confirmed,
});
const newService = (events = new FakeEventRepository(), hasBookings = false) =>
  new EventService(events, bookingsWith(hasBookings), () => NOW);
const input: NewEvent = {
  code: 'RCK-001',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  dateTime: new Date('2030-01-02T18:00:00Z'),
  price: 49.5,
  seatsAvailable: 100,
};

describe('EventService.create', () => {
  it('saves a future event', async () => {
    await expect(newService().create(input)).resolves.toMatchObject(input);
  });

  it('rejects an event that starts now or earlier', async () => {
    await expect(newService().create({ ...input, dateTime: NOW })).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('rejects a code that another event uses', async () => {
    const service = newService();
    await service.create(input);

    await expect(service.create(input)).rejects.toBeInstanceOf(ConflictError);
  });
});

describe('EventService.delete', () => {
  it('removes an event that has no confirmed bookings', async () => {
    const events = new FakeEventRepository();
    const { id } = await events.create(input);

    await newService(events).delete(id);

    expect(events.events).toHaveLength(0);
  });

  it('keeps an event that still has confirmed bookings', async () => {
    const events = new FakeEventRepository();
    const { id } = await events.create(input);

    await expect(newService(events, true).delete(id)).rejects.toBeInstanceOf(ConflictError);
    expect(events.events).toHaveLength(1);
  });

  it('keeps an event whose seats a booking is taking right now', async () => {
    const events = new FakeEventRepository();
    const { id } = await events.create(input);
    events.seatsTaken = true;

    await expect(newService(events).delete(id)).rejects.toBeInstanceOf(ConflictError);
  });

  it('reports an unknown event', async () => {
    await expect(newService().delete('missing')).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('EventService.addSeats', () => {
  it('returns the event with the increased seat count', async () => {
    const events = new FakeEventRepository();
    const { id } = await events.create({ ...input });

    await expect(newService(events).addSeats(id, 50)).resolves.toMatchObject({
      seatsAvailable: 150,
    });
  });

  it('reports an unknown event', async () => {
    await expect(newService().addSeats('missing', 5)).rejects.toBeInstanceOf(NotFoundError);
  });
});
