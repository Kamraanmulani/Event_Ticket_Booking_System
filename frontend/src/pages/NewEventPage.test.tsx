import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminUser, concert, normalUser } from '../test/fixtures';
import { jsonResponse, mockFetch } from '../test/fetchMock';
import { renderApp } from '../test/renderApp';

let fetchMock: ReturnType<typeof mockFetch>;
let createReply: () => Response;

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
  createReply = () => jsonResponse(concert, 201);
  fetchMock.mockImplementation(async (_url, init) =>
    init?.method === 'POST' ? createReply() : jsonResponse([concert]),
  );
});

const posts = () => fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');
const field = (label: string) => screen.getByLabelText(label);
const submit = () => screen.getByRole('button', { name: 'Create event' });

async function fill(user: ReturnType<typeof renderApp>) {
  await user.type(field('Event code'), 'NEW-001');
  await user.type(field('Name'), 'Indie Evening');
  await user.type(field('Venue'), 'City Arena');
  await user.selectOptions(field('Category'), 'concert');
  await user.type(field('Date and time'), '2099-03-01T18:30');
  await user.type(field('Ticket price'), '25.50');
  await user.type(field('Seats'), '100');
}

describe('adding an event', () => {
  it('explains every missing field and sends nothing', async () => {
    const user = renderApp('/admin/events/new', adminUser);

    await user.click(submit());

    expect(field('Event code')).toHaveAccessibleDescription('Enter an event code');
    expect(field('Category')).toHaveAccessibleDescription('Choose a category');
    expect(field('Seats')).toHaveAccessibleDescription('Enter the number of seats, 0 or more');
    expect(field('Event code')).toHaveFocus();
    expect(posts()).toHaveLength(0);
  });

  it('creates the event, says so and returns to the table', async () => {
    const user = renderApp('/admin/events/new', adminUser);
    await fill(user);

    await user.click(submit());

    expect(await screen.findByText('Created Indie Evening')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Manage events' })).toBeInTheDocument();
    expect(posts()[0]?.[0]).toBe('http://localhost:4000/api/events');
    expect(JSON.parse(String(posts()[0]?.[1]?.body))).toEqual({
      code: 'NEW-001',
      name: 'Indie Evening',
      venue: 'City Arena',
      category: 'concert',
      dateTime: new Date(2099, 2, 1, 18, 30).toISOString(),
      price: 25.5,
      seatsAvailable: 100,
    });
  });

  it("puts the server's duplicate code message on the code field", async () => {
    const message = 'An event with code NEW-001 already exists';
    createReply = () => jsonResponse({ code: 'EVENT_CODE_TAKEN', message }, 409);
    const user = renderApp('/admin/events/new', adminUser);
    await fill(user);

    await user.click(submit());

    expect(field('Event code')).toHaveAccessibleDescription(message);
    expect(field('Event code')).toHaveFocus();
    expect(field('Name')).toHaveValue('Indie Evening');
  });

  it('redirects a normal user away', async () => {
    renderApp('/admin/events/new', normalUser);

    expect(await screen.findByRole('heading', { name: 'Events' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Event code')).not.toBeInTheDocument();
  });
});
