import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { concert } from '../../test/fixtures';
import { EventCard } from './EventCard';

describe('EventCard', () => {
  it('shows what, where, when, how much and how many seats', () => {
    render(<EventCard event={concert} />);

    const card = screen.getByRole('article', { name: 'Indie Evening' });
    for (const text of [
      'Concert',
      'City Arena',
      'Fri, 15 Jan, 2027',
      '6:30 pm',
      '₹750',
      '120 seats left',
    ]) {
      expect(card).toHaveTextContent(text);
    }
  });

  it.each([
    [0, 'Sold out'],
    [3, 'Only 3 left'],
  ])('labels an event with %i seats "%s"', (seatsAvailable, label) => {
    render(<EventCard event={{ ...concert, seatsAvailable }} />);

    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
