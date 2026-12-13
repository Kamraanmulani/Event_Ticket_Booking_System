import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { concert, confirmedBooking, normalUser } from '../test/fixtures';
import { jsonResponse, mockFetch, sentRequest } from '../test/fetchMock';
import { renderApp } from '../test/renderApp';
import type { MyBooking } from '../types/booking';

let fetchMock: ReturnType<typeof mockFetch>;

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
});

const reply = (bookings: MyBooking[]) =>
  fetchMock.mockImplementation(async () => jsonResponse(bookings));
const card = (name: string) => screen.findByRole('article', { name });

const past: MyBooking = {
  ...confirmedBooking,
  id: 'b2',
  event: { ...concert, name: 'Old Derby', dateTime: '2000-01-01T10:00:00.000Z' },
};
const cancelled: MyBooking = {
  ...confirmedBooking,
  id: 'b3',
  status: 'cancelled',
  event: { ...concert, name: 'Dev Summit' },
};
const orphaned: MyBooking = { ...confirmedBooking, id: 'b4', status: 'cancelled', event: null };

describe('my bookings', () => {
  it('shows a loading state', () => {
    renderApp('/bookings', normalUser);

    expect(screen.getByRole('status')).toHaveTextContent('Loading your bookings');
  });

  it('lists each booking with its details and status', async () => {
    reply([confirmedBooking, cancelled]);

    renderApp('/bookings', normalUser);

    const booking = await card('Indie Evening');
    for (const [term, detail] of [
      ['Tickets', '2'],
      ['Total price', '₹1,500'],
      ['Booked on', 'Sun, 13 Dec, 2026'],
      ['Event date', 'Thu, 15 Jan, 2099 at 6:30 pm'],
    ]) {
      expect(within(booking).getByText(term as string).nextSibling).toHaveTextContent(
        detail as string,
      );
    }
    expect(booking).toHaveTextContent('Confirmed');
    expect(await card('Dev Summit')).toHaveTextContent('Cancelled');
    expect(sentRequest(fetchMock).url).toBe('http://localhost:4000/api/bookings/me');
  });

  it('offers Cancel only for a confirmed booking of an event still to come', async () => {
    reply([confirmedBooking, past, cancelled, orphaned]);
    const cancelIn = async (name: string) =>
      within(await card(name)).queryByRole('button', { name: 'Cancel booking' });

    renderApp('/bookings', normalUser);

    expect(await cancelIn('Indie Evening')).toBeInTheDocument();
    expect(await cancelIn('Old Derby')).not.toBeInTheDocument();
    expect(await cancelIn('Dev Summit')).not.toBeInTheDocument();
    expect(await cancelIn('Event no longer available')).not.toBeInTheDocument();
  });

  it('invites someone with no bookings to browse events', async () => {
    reply([]);

    renderApp('/bookings', normalUser);

    expect(await screen.findByText('No bookings yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse events' })).toHaveAttribute('href', '/events');
  });

  it('shows the error and loads again on request', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ code: 'INTERNAL_ERROR', message: 'Broken' }, 500))
      .mockResolvedValueOnce(jsonResponse([confirmedBooking]));
    const user = renderApp('/bookings', normalUser);
    expect(await screen.findByRole('alert')).toHaveTextContent('Broken');

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await card('Indie Evening')).toBeInTheDocument();
  });
});

describe('cancelling a booking', () => {
  const posts = () => fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');
  const dialog = () => screen.getByRole('dialog', { name: 'Cancel this booking?' });
  let status: MyBooking['status'];

  /** A tiny server: the list reports `status`, and cancelling answers with `reply`. */
  function serve(cancelReply: () => Response) {
    fetchMock.mockImplementation(async (_url, init) =>
      init?.method === 'POST' ? cancelReply() : jsonResponse([{ ...confirmedBooking, status }]),
    );
  }

  beforeEach(() => {
    status = 'confirmed';
  });

  async function askToCancel() {
    const user = renderApp('/bookings', normalUser);
    await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    return user;
  }

  const confirm = () => within(dialog()).getByRole('button', { name: 'Yes, cancel booking' });

  it('asks first, saying what will be cancelled', async () => {
    serve(() => jsonResponse({}));

    await askToCancel();

    expect(dialog()).toHaveTextContent('2 tickets for Indie Evening');
    expect(posts()).toHaveLength(0);
  });

  it('keeps the booking if the user backs out', async () => {
    serve(() => jsonResponse({}));
    const user = await askToCancel();

    await user.click(within(dialog()).getByRole('button', { name: 'Keep booking' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(posts()).toHaveLength(0);
  });

  it('cancels, says so and updates the list', async () => {
    serve(() => {
      status = 'cancelled';
      return jsonResponse({ ...confirmedBooking, status });
    });
    const user = await askToCancel();

    await user.click(confirm());

    expect(await screen.findByText('Booking cancelled for Indie Evening')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByText('Cancelled')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();
    // The button that was pressed is gone, so focus must not fall off the page.
    expect(screen.getByRole('main')).toHaveFocus();
    expect(posts()[0]?.[0]).toBe('http://localhost:4000/api/bookings/b1/cancel');
  });

  it('shows why the server refused', async () => {
    serve(() =>
      jsonResponse({ code: 'EVENT_ALREADY_STARTED', message: 'This event has started' }, 409),
    );
    const user = await askToCancel();

    await user.click(confirm());

    expect(await screen.findByRole('alert')).toHaveTextContent('This event has started');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('sends one request however often it is pressed', async () => {
    fetchMock.mockImplementation((_url, init) =>
      init?.method === 'POST'
        ? new Promise<Response>(() => {})
        : Promise.resolve(jsonResponse([confirmedBooking])),
    );
    const user = await askToCancel();

    await user.click(confirm());
    await user.click(within(dialog()).getByRole('button', { name: 'Cancelling…' }));

    expect(posts()).toHaveLength(1);
  });
});
