import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminUser, concert, normalUser } from '../test/fixtures';
import { jsonResponse, mockFetch } from '../test/fetchMock';
import { renderApp } from '../test/renderApp';

let fetchMock: ReturnType<typeof mockFetch>;

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
  fetchMock.mockImplementation(async () => jsonResponse([concert]));
});

const failure = () => jsonResponse({ code: 'INTERNAL_ERROR', message: 'Something broke' }, 500);

describe('an address that does not exist', () => {
  it('says so and offers a way home', async () => {
    const user = renderApp('/no-such-page', normalUser);

    await user.click(screen.getByRole('link', { name: 'Go to the home page' }));

    expect(await screen.findByRole('heading', { name: 'Events' })).toBeInTheDocument();
  });
});

describe('admin pages when the events do not load', () => {
  it.each([
    ['/admin/events', 'Events did not load', 'CON-001'],
    ['/admin/events/e1/edit', 'Event did not load', 'Save changes'],
  ])('%s explains and can try again', async (path, title, loaded) => {
    fetchMock.mockImplementationOnce(async () => failure());
    const user = renderApp(path, adminUser);
    expect(await screen.findByRole('alert')).toHaveTextContent(title);

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText(loaded)).toBeInTheDocument();
  });
});

describe('a dialog closed by the browser, as Escape does', () => {
  it('is put away and can be opened again', async () => {
    const user = renderApp('/events', normalUser);
    await user.click(await screen.findByRole('button', { name: 'Book tickets' }));

    screen.getByRole<HTMLDialogElement>('dialog').close();

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Book tickets' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

describe('after booking one ticket', () => {
  async function bookOne() {
    const user = renderApp('/events', normalUser);
    await user.click(await screen.findByRole('button', { name: 'Book tickets' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.click(dialog.getByRole('button', { name: 'Confirm booking' }));
  }

  it('keeps the list even if refreshing the seats fails', async () => {
    let booked = false;
    fetchMock.mockImplementation(async (_url, init) => {
      if (init?.method === 'POST') {
        booked = true;
        return jsonResponse({}, 201);
      }
      return booked ? failure() : jsonResponse([concert]);
    });

    await bookOne();

    expect(await screen.findByText('Booked 1 ticket for Indie Evening')).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    expect(screen.getByRole('article', { name: 'Indie Evening' })).toBeInTheDocument();
    expect(screen.queryByText('Events did not load')).not.toBeInTheDocument();
  });
});

describe('adding a single seat', () => {
  it('says "seat", not "seats"', async () => {
    const user = renderApp('/admin/events', adminUser);
    await user.click(await screen.findByRole('button', { name: 'Add seats to Indie Evening' }));

    await user.type(screen.getByLabelText('Seats to add'), '1');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    expect(await screen.findByText('Added 1 seat to Indie Evening')).toBeInTheDocument();
  });
});
