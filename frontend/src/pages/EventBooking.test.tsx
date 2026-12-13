import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { concert, normalUser } from '../test/fixtures';
import { jsonResponse, mockFetch } from '../test/fetchMock';
import { renderApp } from '../test/renderApp';

let fetchMock: ReturnType<typeof mockFetch>;
let seats: number;

/** A tiny server: the list reports `seats`, and booking answers with `bookingReply`. */
function serve(bookingReply: () => Response) {
  fetchMock.mockImplementation(async (_url, init) =>
    init?.method === 'POST'
      ? bookingReply()
      : jsonResponse([{ ...concert, seatsAvailable: seats }]),
  );
}

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
  seats = 5;
});

async function bookTwo() {
  const user = renderApp('/events', normalUser);
  await user.click(await screen.findByRole('button', { name: 'Book tickets' }));
  await user.click(screen.getByRole('button', { name: 'One ticket more' }));
  await user.click(screen.getByRole('button', { name: 'Confirm booking' }));
  return user;
}

const card = () => screen.getByRole('article', { name: 'Indie Evening' });
const posts = () => fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');

describe('booking from the events page', () => {
  it('books, says so, closes the dialog and updates the card', async () => {
    serve(() => {
      seats = 3;
      return jsonResponse({ id: 'b1', tickets: 2 }, 201);
    });

    await bookTwo();

    expect(await screen.findByText('Booked 2 tickets for Indie Evening')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(card()).toHaveTextContent('Only 3 left'));
    expect(posts()).toHaveLength(1);
    expect(posts()[0]?.[0]).toBe('http://localhost:4000/api/events/e1/book');
    expect(posts()[0]?.[1]?.body).toBe('{"tickets":2}');
  });

  it("shows the server's error and the seats that are really left", async () => {
    serve(() => {
      seats = 1;
      return jsonResponse({ code: 'SEATS_EXCEEDED', message: 'Only 1 seat is left' }, 409);
    });

    await bookTwo();

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat is left');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(within(card()).getByText('Only 1 left')).toBeInTheDocument());
  });

  it('keeps the list on screen while it updates', async () => {
    serve(() => jsonResponse({ id: 'b1', tickets: 2 }, 201));

    await bookTwo();

    await screen.findByText('Booked 2 tickets for Indie Evening');
    expect(screen.queryByText('Loading events…')).not.toBeInTheDocument();
    expect(card()).toBeInTheDocument();
  });

  it('closes the dialog without booking', async () => {
    serve(() => jsonResponse({}, 500));
    const user = renderApp('/events', normalUser);
    await user.click(await screen.findByRole('button', { name: 'Book tickets' }));

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(posts()).toHaveLength(0);
  });
});
