import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminUser, concert, confirmedBooking, normalUser } from './test/fixtures';
import { jsonResponse, mockFetch } from './test/fetchMock';
import { renderApp } from './test/renderApp';

beforeEach(() => {
  localStorage.clear();
  document.title = '';
  mockFetch().mockImplementation(async (url) =>
    jsonResponse(String(url).includes('/bookings') ? [confirmedBooking] : [concert]),
  );
});

describe('page titles', () => {
  it.each([
    ['/login', undefined, 'Log in'],
    ['/register', undefined, 'Create your account'],
    ['/events', normalUser, 'Events'],
    ['/bookings', normalUser, 'My bookings'],
    ['/admin/events', adminUser, 'Manage events'],
    ['/admin/events/new', adminUser, 'Add event'],
    ['/admin/events/e1/edit', adminUser, 'Edit event'],
    ['/no-such-page', undefined, 'Page not found'],
  ])('names %s in the browser tab', async (path, user, title) => {
    renderApp(path, user);

    await waitFor(() => expect(document.title).toBe(`${title} | Event Tickets`));
  });
});

describe('keyboard focus', () => {
  const heading = (name: string) => screen.findByRole('heading', { level: 1, name });
  const main = () => screen.getByRole('main');
  const navLink = (name: string) =>
    within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name });

  it('moves to the content of the new page after following a link', async () => {
    const user = renderApp('/events', normalUser);

    await user.click(navLink('My Bookings'));

    await heading('My bookings');
    expect(main()).toHaveFocus();
  });

  it('is left alone when a page first loads', async () => {
    renderApp('/events', normalUser);

    await heading('Events');
    expect(document.body).toHaveFocus();
  });

  it('stays in the search box while the search changes the address', async () => {
    const user = renderApp('/events', normalUser);
    const search = screen.getByLabelText('Search by name');

    await user.type(search, 'jazz');

    await screen.findByRole('button', { name: 'Clear filters' });
    expect(search).toHaveFocus();
  });

  it('can jump past the header with the skip link', () => {
    renderApp('/events', normalUser);

    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    expect(main()).toHaveAttribute('id', 'main');
    expect(main()).toHaveAttribute('tabindex', '-1');
  });
});
