import { describe, expect, it } from 'vitest';
import { formatDate, formatPrice, formatTime } from './format';

// Built from local parts, so the expected text is the same in every time zone.
const evening = new Date(2027, 0, 15, 18, 30).toISOString();

describe('format', () => {
  it('writes a date with its weekday', () => {
    expect(formatDate(evening)).toBe('Fri, 15 Jan, 2027');
  });

  it('writes a time on the 12-hour clock', () => {
    expect(formatTime(evening)).toBe('6:30 pm');
  });

  it.each([
    [35, '₹35'],
    [125000, '₹1,25,000'],
    [25.5, '₹25.50'],
    [0, 'Free'],
  ])('writes the price %s as %s', (price, text) => {
    expect(formatPrice(price)).toBe(text);
  });
});
