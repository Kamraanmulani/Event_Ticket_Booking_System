import { ConflictError, ValidationError } from '../../src/errors/app-error';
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

  async create(event: NewEvent) {
    const stored = { ...event, id: '1', createdAt: new Date(), updatedAt: new Date() };
    this.events.push(stored);
    return stored;
  }
}

const NOW = new Date('2030-01-01T12:00:00Z');
const newService = () => new EventService(new FakeEventRepository(), () => NOW);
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
