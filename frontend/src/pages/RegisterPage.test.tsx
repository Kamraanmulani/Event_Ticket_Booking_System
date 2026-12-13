import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { normalUser } from '../test/fixtures';
import { jsonResponse, mockFetch, sentRequest } from '../test/fetchMock';
import { renderApp } from '../test/renderApp';

let fetchMock: ReturnType<typeof mockFetch>;

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
  // Anything not queued by a test is the events page asking for its list.
  fetchMock.mockImplementation(async () => jsonResponse([]));
});

const name = () => screen.getByLabelText('Name');
const email = () => screen.getByLabelText('Email');
const password = () => screen.getByLabelText('Password');
const submit = () => screen.getByRole('button', { name: 'Create account' });
const heading = (text: string) => screen.findByRole('heading', { name: text });

async function register(user: ReturnType<typeof renderApp>) {
  await user.type(name(), 'Asha');
  await user.type(email(), 'asha@example.com');
  await user.type(password(), 'secret-password');
  await user.click(submit());
}

describe('register page', () => {
  it('explains each problem and does not call the server', async () => {
    const user = renderApp('/register');

    await user.click(submit());

    expect(name()).toHaveAccessibleDescription('Enter your name');
    expect(email()).toHaveAccessibleDescription('Enter your email address');
    expect(password()).toHaveAccessibleDescription('Enter your password');
    expect(name()).toHaveFocus();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('creates the account and goes to the events dashboard', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(normalUser, 201))
      .mockResolvedValueOnce(jsonResponse({ token: 'abc', user: normalUser }));

    await register(renderApp('/register'));

    expect(await heading('Events')).toBeInTheDocument();
    expect(sentRequest(fetchMock).url).toBe('http://localhost:4000/api/auth/register');
  });

  it('says when the email is already used', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ code: 'EMAIL_TAKEN', message: 'This email is already registered' }, 409),
    );

    await register(renderApp('/register'));

    expect(await screen.findByRole('alert')).toHaveTextContent('This email is already registered');
    expect(submit()).toBeEnabled();
  });

  it('disables the button and says it is working', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));

    await register(renderApp('/register'));

    expect(screen.getByRole('button', { name: 'Creating account…' })).toBeDisabled();
  });
});

describe('moving between login and register', () => {
  it('links both ways', async () => {
    const user = renderApp('/login');

    await user.click(screen.getByRole('link', { name: 'Create an account' }));
    expect(await heading('Create your account')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Log in instead' }));
    expect(await heading('Log in')).toBeInTheDocument();
  });

  it('keeps the page the visitor first asked for', async () => {
    // Registering makes two calls, and each reply body can be read only once.
    fetchMock
      .mockResolvedValueOnce(jsonResponse(normalUser, 201))
      .mockResolvedValueOnce(jsonResponse({ token: 'abc', user: normalUser }));
    const user = renderApp('/bookings');
    await user.click(screen.getByRole('link', { name: 'Create an account' }));

    await register(user);

    expect(await heading('My bookings')).toBeInTheDocument();
  });
});
