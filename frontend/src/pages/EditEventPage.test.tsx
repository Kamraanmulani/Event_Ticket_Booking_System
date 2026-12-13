import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminUser, concert, normalUser } from '../test/fixtures';
import { jsonResponse, mockFetch } from '../test/fetchMock';
import { renderApp } from '../test/renderApp';

let fetchMock: ReturnType<typeof mockFetch>;
let updateReply: () => Response;

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
  updateReply = () => jsonResponse(concert);
  fetchMock.mockImplementation(async (_url, init) =>
    init?.method === 'PUT' ? updateReply() : jsonResponse([concert]),
  );
});

const puts = () => fetchMock.mock.calls.filter(([, init]) => init?.method === 'PUT');
const field = (label: string) => screen.findByLabelText(label);
const submit = () => screen.getByRole('button', { name: 'Save changes' });

describe('editing an event', () => {
  it('fills the form with the event, without a seats field', async () => {
    renderApp('/admin/events/e1/edit', adminUser);

    expect(await field('Event code')).toHaveValue('CON-001');
    expect(await field('Date and time')).toHaveValue('2099-01-15T18:30');
    expect(await field('Ticket price')).toHaveValue('750');
    expect(screen.queryByLabelText('Seats')).not.toBeInTheDocument();
    expect(screen.getByText(/120 seats available/)).toBeInTheDocument();
  });

  it('saves the changes without sending seats, and returns to the table', async () => {
    const user = renderApp('/admin/events/e1/edit', adminUser);
    await user.clear(await field('Name'));
    await user.type(await field('Name'), 'Indie Night');

    await user.click(submit());

    expect(await screen.findByText('Saved Indie Night')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Manage events' })).toBeInTheDocument();
    expect(puts()[0]?.[0]).toBe('http://localhost:4000/api/events/e1');
    const body = JSON.parse(String(puts()[0]?.[1]?.body));
    expect(body).toMatchObject({ name: 'Indie Night', price: 750 });
    expect(body).not.toHaveProperty('seatsAvailable');
  });

  it("shows the server's duplicate code message", async () => {
    const message = 'An event with code CON-001 already exists';
    updateReply = () => jsonResponse({ code: 'EVENT_CODE_TAKEN', message }, 409);
    const user = renderApp('/admin/events/e1/edit', adminUser);
    await field('Name');

    await user.click(submit());

    expect(await field('Event code')).toHaveAccessibleDescription(message);
  });

  it('says when the event is not among the upcoming ones', async () => {
    renderApp('/admin/events/gone/edit', adminUser);

    expect(await screen.findByText('Event not found')).toBeInTheDocument();
  });

  it('redirects a normal user away', async () => {
    renderApp('/admin/events/e1/edit', normalUser);

    expect(await screen.findByRole('heading', { name: 'Events' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Event code')).not.toBeInTheDocument();
  });
});
