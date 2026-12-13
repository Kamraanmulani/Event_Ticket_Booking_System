import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminUser, normalUser } from '../../test/fixtures';
import { renderApp } from '../../test/renderApp';

beforeEach(() => localStorage.clear());

const nav = () => within(screen.getByRole('navigation', { name: 'Main' }));
const link = (name: string) => nav().queryByRole('link', { name });
const heading = (name: string) => screen.findByRole('heading', { name });

describe('NavBar', () => {
  it('offers a visitor only logging in and registering', () => {
    renderApp('/login');

    expect(link('Log in')).toBeInTheDocument();
    expect(link('Register')).toBeInTheDocument();
    expect(link('My Bookings')).not.toBeInTheDocument();
    expect(nav().queryByRole('button', { name: 'Logout' })).not.toBeInTheDocument();
  });

  it("shows a user's name and links, without Admin", () => {
    renderApp('/events', normalUser);

    expect(nav().getByText('Asha')).toBeInTheDocument();
    expect(link('Events')).toHaveAttribute('href', '/events');
    expect(link('My Bookings')).toHaveAttribute('href', '/bookings');
    expect(link('Admin')).not.toBeInTheDocument();
    expect(link('Log in')).not.toBeInTheDocument();
  });

  it('gives an admin a link to the admin page', async () => {
    const user = renderApp('/events', adminUser);

    await user.click(nav().getByRole('link', { name: 'Admin' }));

    expect(await heading('Manage events')).toBeInTheDocument();
  });

  it('keeps a normal user out of the admin page', async () => {
    renderApp('/admin/events', normalUser);

    expect(await heading('Events')).toBeInTheDocument();
  });

  it('logs out and returns to the login page', async () => {
    const user = renderApp('/events', normalUser);

    await user.click(nav().getByRole('button', { name: 'Logout' }));

    expect(await heading('Log in')).toBeInTheDocument();
    expect(localStorage).toHaveLength(0);
  });
});
