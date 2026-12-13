import { BookingStore, NewBooking, StoredBooking } from '../../src/repositories/booking.repository';
import { SeatInventory, StoredEvent } from '../../src/repositories/event.repository';

export const NOW = new Date('2030-01-01T12:00:00Z');

export class FakeSeats implements SeatInventory {
  event: StoredEvent = {
    id: 'event-1',
    code: 'RCK-001',
    name: 'Rock Night',
    venue: 'City Arena',
    category: 'concert',
    dateTime: new Date('2030-02-01T18:00:00Z'),
    price: 25,
    seatsAvailable: 10,
    createdAt: NOW,
    updatedAt: NOW,
  };

  async findById(id: string) {
    return id === this.event.id ? this.event : null;
  }

  async findByIds(ids: string[]) {
    return ids.includes(this.event.id) ? [this.event] : [];
  }

  async reserveSeats(id: string, tickets: number, now: Date) {
    const { event } = this;
    if (id !== event.id || event.dateTime <= now || event.seatsAvailable < tickets) return null;
    event.seatsAvailable -= tickets;
    return event;
  }

  async releaseSeats(_id: string, tickets: number) {
    this.event.seatsAvailable += tickets;
  }
}

export class FakeBookings implements BookingStore {
  readonly saved: StoredBooking[] = [];

  nextId() {
    return `booking-${this.saved.length + 1}`;
  }

  async create(booking: NewBooking) {
    const stored: StoredBooking = { ...booking, status: 'confirmed', bookedAt: NOW };
    this.saved.push(stored);
    return stored;
  }

  async findById(id: string) {
    return this.saved.find((booking) => booking.id === id) ?? null;
  }

  async findByUser(userId: string) {
    return this.saved.filter((booking) => booking.userId === userId);
  }

  async markCancelled(id: string, cancelledAt: Date) {
    const booking = await this.findById(id);
    if (!booking || booking.status !== 'confirmed') return null;
    return Object.assign(booking, { status: 'cancelled' as const, cancelledAt });
  }
}
