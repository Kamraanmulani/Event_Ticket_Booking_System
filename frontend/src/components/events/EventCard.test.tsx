import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { concert } from '../../test/fixtures';
import { EventCard } from './EventCard';

describe('EventCard', () => {
  it('shows what, where, when, how much and how many seats', () => {
    render(<EventCard event={concert} onBook={() => {}} />);

    const card = screen.getByRole('article', { name: 'Indie Evening' });
    for (const text of [
      'Concert',
      'City Arena',
      'Thu, 15 Jan, 2099',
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
    render(<EventCard event={{ ...concert, seatsAvailable }} onBook={() => {}} />);

    expect(screen.getByText(label)).toBeInTheDocument();
  });
});

describe('the Book button', () => {
  const button = () => screen.getByRole('button', { name: 'Book tickets' });

  it('asks to book this event', async () => {
    const onBook = vi.fn();
    render(<EventCard event={concert} onBook={onBook} />);

    await userEvent.click(button());

    expect(onBook).toHaveBeenCalledExactlyOnceWith(concert);
  });

  it.each([
    ['No seats left', { seatsAvailable: 0 }],
    ['This event has already started', { dateTime: '2000-01-01T10:00:00.000Z' }],
  ])('is disabled and says "%s"', (reason, change) => {
    render(<EventCard event={{ ...concert, ...change }} onBook={() => {}} />);

    expect(button()).toBeDisabled();
    expect(button()).toHaveAccessibleDescription(reason);
    expect(screen.getByText(reason)).toBeVisible();
  });
});
