import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminUser, concert } from '../test/fixtures';
import { jsonResponse, mockFetch } from '../test/fetchMock';
import { renderApp } from '../test/renderApp';
import type { TicketEvent } from '../types/event';

let fetchMock: ReturnType<typeof mockFetch>;
let events: TicketEvent[];

/** A tiny server: GET lists `events`, anything else is answered by `change`. */
function serve(change: () => Response = () => jsonResponse({})) {
  fetchMock.mockImplementation(async (_url, init) =>
    init?.method === 'GET' ? jsonResponse(events) : change(),
  );
}

const sent = (method: string) => fetchMock.mock.calls.filter(([, init]) => init?.method === method);
const row = () => screen.findByRole('row', { name: /Indie Evening/ });

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
  events = [concert];
  serve();
});

describe('the admin events table', () => {
  it('lists each event with its details and actions', async () => {
    renderApp('/admin/events', adminUser);

    const found = within(await row());
    for (const text of ['CON-001', 'Concert', 'City Arena', 'Thu, 15 Jan, 2099', '₹750', '120']) {
      expect(found.getByText(text, { exact: false })).toBeInTheDocument();
    }
    expect(found.getByRole('link', { name: 'Edit Indie Evening' })).toHaveAttribute(
      'href',
      '/admin/events/e1/edit',
    );
    expect(found.getByRole('button', { name: 'Add seats to Indie Evening' })).toBeInTheDocument();
    expect(found.getByRole('button', { name: 'Delete Indie Evening' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Add event' })).toHaveAttribute(
      'href',
      '/admin/events/new',
    );
  });

  it('says when there are no events', async () => {
    events = [];

    renderApp('/admin/events', adminUser);

    expect(await screen.findByText('No upcoming events')).toBeInTheDocument();
  });
});

describe('deleting an event', () => {
  const dialog = () => screen.getByRole('dialog', { name: 'Delete this event?' });

  async function askToDelete() {
    const user = renderApp('/admin/events', adminUser);
    await user.click(await screen.findByRole('button', { name: 'Delete Indie Evening' }));
    return user;
  }

  it('asks first', async () => {
    const user = await askToDelete();
    expect(dialog()).toHaveTextContent('Indie Evening');

    await user.click(within(dialog()).getByRole('button', { name: 'Keep event' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sent('DELETE')).toHaveLength(0);
  });

  it('deletes, says so and updates the table', async () => {
    serve(() => {
      events = [];
      return new Response(null, { status: 204 });
    });
    const user = await askToDelete();

    await user.click(within(dialog()).getByRole('button', { name: 'Delete event' }));

    expect(await screen.findByText('Deleted Indie Evening')).toBeInTheDocument();
    expect(await screen.findByText('No upcoming events')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveFocus();
    expect(sent('DELETE')[0]?.[0]).toBe('http://localhost:4000/api/events/e1');
  });

  it('shows why the server refused and keeps the event', async () => {
    const message = 'This event has confirmed bookings and cannot be deleted';
    serve(() => jsonResponse({ code: 'EVENT_HAS_BOOKINGS', message }, 409));
    const user = await askToDelete();

    await user.click(within(dialog()).getByRole('button', { name: 'Delete event' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await row()).toBeInTheDocument();
  });
});

describe('adding seats', () => {
  const dialog = () => screen.getByRole('dialog', { name: 'Add seats' });
  const field = () => within(dialog()).getByLabelText('Seats to add');
  const submit = () => within(dialog()).getByRole('button', { name: 'Add seats' });

  async function open() {
    const user = renderApp('/admin/events', adminUser);
    await user.click(await screen.findByRole('button', { name: 'Add seats to Indie Evening' }));
    return user;
  }

  it('asks for a whole number of 1 or more', async () => {
    const user = await open();

    await user.type(field(), '0');
    await user.click(submit());

    expect(field()).toHaveAccessibleDescription('Enter a whole number, 1 or more');
    expect(sent('POST')).toHaveLength(0);
  });

  it('adds them, says so and updates the table', async () => {
    serve(() => {
      events = [{ ...concert, seatsAvailable: 170 }];
      return jsonResponse(events[0]);
    });
    const user = await open();

    await user.type(field(), '50');
    await user.click(submit());

    expect(await screen.findByText('Added 50 seats to Indie Evening')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: '170' })).toBeInTheDocument();
    expect(sent('POST')[0]?.[0]).toBe('http://localhost:4000/api/events/e1/add-seats');
    expect(sent('POST')[0]?.[1]?.body).toBe('{"seats":50}');
  });

  it("keeps the dialog open with the server's message when refused", async () => {
    serve(() => jsonResponse({ code: 'EVENT_NOT_FOUND', message: 'Event not found' }, 404));
    const user = await open();

    await user.type(field(), '5');
    await user.click(submit());

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent('Event not found');
  });
});
