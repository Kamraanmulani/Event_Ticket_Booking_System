import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { concert } from '../../test/fixtures';
import type { TicketEvent } from '../../types/event';
import { BookingModal } from './BookingModal';

function open(change: Partial<TicketEvent> = {}, onConfirm = vi.fn(async () => {})) {
  const onClose = vi.fn();
  const event = { ...concert, seatsAvailable: 3, ...change };
  const view = render(<BookingModal event={event} onConfirm={onConfirm} onClose={onClose} />);
  const rerender = (next: Partial<TicketEvent>) =>
    view.rerender(
      <BookingModal event={{ ...event, ...next }} onConfirm={onConfirm} onClose={onClose} />,
    );
  return { user: userEvent.setup(), onConfirm, onClose, rerender };
}

const fewer = () => screen.getByRole('button', { name: 'One ticket fewer' });
const more = () => screen.getByRole('button', { name: 'One ticket more' });
const tickets = () => screen.getByRole('status', { name: 'Tickets' });
const total = () => screen.getByRole('status', { name: 'Total price' });
const confirm = () => screen.getByRole('button', { name: 'Confirm booking' });

describe('BookingModal', () => {
  it('opens as a dialog about the event, starting at one ticket', () => {
    open();

    expect(screen.getByRole('dialog', { name: 'Indie Evening' })).toBeInTheDocument();
    expect(tickets()).toHaveTextContent('1');
    expect(total()).toHaveTextContent('₹750');
  });

  it('never goes below one ticket', () => {
    open();

    expect(fewer()).toBeDisabled();
  });

  it('never goes above the seats left', async () => {
    const { user } = open();

    await user.click(more());
    await user.click(more());

    expect(tickets()).toHaveTextContent('3');
    expect(more()).toBeDisabled();
  });

  it('updates the total as the number changes', async () => {
    const { user } = open();

    await user.click(more());
    expect(total()).toHaveTextContent('₹1,500');

    await user.click(fewer());
    expect(total()).toHaveTextContent('₹750');
  });

  it('lowers the number when seats run out while it is open', async () => {
    const { user, rerender } = open();
    await user.click(more());
    await user.click(more());

    rerender({ seatsAvailable: 2 });

    expect(tickets()).toHaveTextContent('2');
    expect(total()).toHaveTextContent('₹1,500');
  });

  it.each([
    ['No seats left', { seatsAvailable: 0 }],
    ['This event has already started', { dateTime: '2000-01-01T10:00:00.000Z' }],
  ])('cannot be confirmed when it says "%s"', (reason, change) => {
    open(change);

    expect(screen.getByText(reason)).toBeInTheDocument();
    expect(confirm()).toBeDisabled();
  });

  it('confirms the chosen number once, and shows it is working', async () => {
    const onConfirm = vi.fn(() => new Promise<void>(() => {}));
    const { user } = open({}, onConfirm);
    await user.click(more());

    await user.click(confirm());
    await user.click(screen.getByRole('button', { name: 'Booking…' }));

    expect(onConfirm).toHaveBeenCalledExactlyOnceWith(2);
    expect(screen.getByRole('button', { name: 'Booking…' })).toBeDisabled();
  });

  it('closes without booking', async () => {
    const { user, onClose, onConfirm } = open();

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
