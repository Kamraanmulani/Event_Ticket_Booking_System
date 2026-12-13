import { useId, useState } from 'react';
import type { TicketEvent } from '../../types/event';
import { bookingBlocker, clampTickets, totalPrice } from '../../utils/bookingRules';
import { formatDate, formatPrice, formatTime } from '../../utils/format';
import { Modal } from '../ui/Modal';
import { QuantityStepper } from './QuantityStepper';

interface BookingModalProps {
  event: TicketEvent;
  onConfirm: (tickets: number) => Promise<void>;
  onClose: () => void;
}

export function BookingModal({ event, onConfirm, onClose }: BookingModalProps) {
  const [requested, setRequested] = useState(1);
  const [isBooking, setBooking] = useState(false);
  const totalId = useId();
  const blocker = bookingBlocker(event);
  // Derived, so the number drops by itself if seats are taken while the dialog is open.
  const tickets = clampTickets(requested, event.seatsAvailable);

  async function confirm() {
    setBooking(true);
    await onConfirm(tickets);
    setBooking(false);
  }

  return (
    <Modal title={event.name} onClose={onClose}>
      <p className="mt-1 text-muted">
        {event.venue}, {formatDate(event.dateTime)} at {formatTime(event.dateTime)}
      </p>
      <div className="mt-6">
        <QuantityStepper value={tickets} max={event.seatsAvailable} onChange={setRequested} />
        <p className="mt-1 text-sm text-muted">
          {formatPrice(event.price)} each, {event.seatsAvailable} available
        </p>
      </div>
      <div className="mt-6 flex items-baseline justify-between border-t-2 border-dashed border-line pt-4">
        <span id={totalId} className="font-semibold">
          Total price
        </span>
        <output aria-labelledby={totalId} className="font-display text-3xl font-extrabold">
          {formatPrice(totalPrice(event.price, tickets))}
        </output>
      </div>
      {blocker && <p className="mt-4 font-medium text-danger">{blocker}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-control px-5 py-2.5 font-semibold text-brand hover:bg-brand-soft"
        >
          Close
        </button>
        <button
          type="button"
          disabled={isBooking || Boolean(blocker)}
          onClick={confirm}
          className="cursor-pointer rounded-control bg-brand px-5 py-2.5 font-semibold text-surface hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isBooking ? 'Booking…' : 'Confirm booking'}
        </button>
      </div>
    </Modal>
  );
}
