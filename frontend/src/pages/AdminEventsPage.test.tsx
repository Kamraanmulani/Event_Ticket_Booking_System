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
