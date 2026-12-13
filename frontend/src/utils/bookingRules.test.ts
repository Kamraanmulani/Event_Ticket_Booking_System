import { describe, expect, it } from 'vitest';
import { concert } from '../test/fixtures';
import { bookingBlocker, canCancel, clampTickets, totalPrice } from './bookingRules';

const now = new Date(2027, 0, 15, 12, 0);
const at = (minutes: number) => new Date(now.getTime() + minutes * 60_000).toISOString();

describe('bookingBlocker', () => {
  it('allows an upcoming event with seats', () => {
    expect(bookingBlocker({ ...concert, dateTime: at(1) }, now)).toBeNull();
  });

  it.each([0, -1])('blocks an event starting %i minutes from now', (minutes) => {
    expect(bookingBlocker({ ...concert, dateTime: at(minutes) }, now)).toBe(
      'This event has already started',
    );
  });

  it('blocks a sold out event', () => {
    expect(bookingBlocker({ ...concert, seatsAvailable: 0 }, now)).toBe('No seats left');
  });
});

describe('clampTickets', () => {
  it.each([
    [0, 5, 1],
    [-3, 5, 1],
    [3, 5, 3],
    [9, 5, 5],
    [2.7, 5, 2],
    [4, 0, 1],
  ])('turns %d tickets with %i seats left into %i', (requested, seats, expected) => {
    expect(clampTickets(requested, seats)).toBe(expected);
  });
});

describe('totalPrice', () => {
  it.each([
    [750, 3, 2250],
    [19.99, 3, 59.97],
    [0.1, 3, 0.3],
    [0, 4, 0],
  ])('multiplies %d by %i without rounding errors', (price, tickets, total) => {
    expect(totalPrice(price, tickets)).toBe(total);
  });
});

describe('canCancel', () => {
  const booking = { status: 'confirmed' as const, event: { ...concert, dateTime: at(1) } };

  it('allows a confirmed booking of an event that has not started', () => {
    expect(canCancel(booking, now)).toBe(true);
  });

  it.each([0, -1])('refuses once the event starts %i minutes from now', (minutes) => {
    expect(canCancel({ ...booking, event: { ...concert, dateTime: at(minutes) } }, now)).toBe(
      false,
    );
  });

  it('refuses a booking that is already cancelled', () => {
    expect(canCancel({ ...booking, status: 'cancelled' }, now)).toBe(false);
  });

  it('refuses when the event no longer exists', () => {
    expect(canCancel({ ...booking, event: null }, now)).toBe(false);
  });
});
