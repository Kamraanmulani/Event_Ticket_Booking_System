import { describe, expect, it } from 'vitest';
import { seatStatus } from './seats';

describe('seatStatus', () => {
  it.each([
    [0, 'sold-out', 'Sold out'],
    [1, 'few', 'Only 1 left'],
    [10, 'few', 'Only 10 left'],
    [11, 'available', '11 seats left'],
    [250, 'available', '250 seats left'],
  ])('describes %i seats as %s', (seats, level, label) => {
    expect(seatStatus(seats)).toEqual({ level, label });
  });
});
