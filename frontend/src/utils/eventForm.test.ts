import { describe, expect, it } from 'vitest';
import { concert } from '../test/fixtures';
import {
  emptyEventForm,
  toEventDetails,
  toFormValues,
  validateEventDetails,
  validateNewEvent,
  validateSeatsToAdd,
} from './eventForm';

const now = new Date(2027, 0, 1, 12, 0);
const valid = {
  code: 'NEW-001',
  name: 'Indie Evening',
  venue: 'City Arena',
  category: 'concert',
  dateTime: '2027-03-01T18:30',
  price: '25.50',
  seatsAvailable: '100',
};

describe('validateNewEvent', () => {
  it('accepts a complete event', () => {
    expect(validateNewEvent(valid, now)).toEqual({});
  });

  it('asks for every field', () => {
    expect(validateNewEvent(emptyEventForm, now)).toEqual({
      code: 'Enter an event code',
      name: 'Enter a name',
      venue: 'Enter a venue',
      category: 'Choose a category',
      dateTime: 'Enter the date and time',
      price: 'Enter a price, 0 or more',
      seatsAvailable: 'Enter the number of seats, 0 or more',
    });
  });

  it.each([
    ['dateTime', '2027-01-01T12:00', 'The date and time must be in the future'],
    ['price', '-1', 'Enter a price, 0 or more'],
    ['price', 'ten', 'Enter a price, 0 or more'],
    ['price', '9.999', 'A price can have at most 2 decimals'],
    ['seatsAvailable', '-1', 'Enter the number of seats, 0 or more'],
    ['seatsAvailable', '2.5', 'Enter the number of seats, 0 or more'],
  ])('rejects %s "%s"', (field, value, message) => {
    expect(validateNewEvent({ ...valid, [field]: value }, now)).toEqual({ [field]: message });
  });
});

describe('validateEventDetails', () => {
  it('ignores seats, which editing cannot change', () => {
    expect(validateEventDetails({ ...valid, seatsAvailable: '' }, now)).toEqual({});
  });
});

describe('validateSeatsToAdd', () => {
  it('accepts a whole number of 1 or more', () => {
    expect(validateSeatsToAdd({ seats: '50' })).toEqual({});
  });

  it.each(['', '0', '-3', '1.5', 'many'])('rejects "%s"', (seats) => {
    expect(validateSeatsToAdd({ seats })).toEqual({ seats: 'Enter a whole number, 1 or more' });
  });
});

describe('converting between the form and the API', () => {
  it('sends trimmed text, a numeric price and the local time as an instant', () => {
    expect(toEventDetails({ ...valid, name: '  Indie Evening ' })).toEqual({
      code: 'NEW-001',
      name: 'Indie Evening',
      venue: 'City Arena',
      category: 'concert',
      dateTime: new Date(2027, 2, 1, 18, 30).toISOString(),
      price: 25.5,
    });
  });

  it("fills the form from an event, in the user's local time", () => {
    expect(toFormValues(concert)).toEqual({
      code: 'CON-001',
      name: 'Indie Evening',
      venue: 'City Arena',
      category: 'concert',
      dateTime: '2099-01-15T18:30',
      price: '750',
      seatsAvailable: '120',
    });
  });
});
