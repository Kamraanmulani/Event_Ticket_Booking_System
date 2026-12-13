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

const heading = (name: string) => screen.findByRole('heading', { level: 1, name });
const main = () => screen.getByRole('main');
const navLink = (name: string) =>
  within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name });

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
