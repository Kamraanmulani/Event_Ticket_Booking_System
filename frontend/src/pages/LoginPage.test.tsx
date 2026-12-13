import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { normalUser } from '../test/fixtures';
import { jsonResponse, mockFetch } from '../test/fetchMock';
import { renderApp } from '../test/renderApp';

let fetchMock: ReturnType<typeof mockFetch>;

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
});

const email = () => screen.getByLabelText('Email');
const password = () => screen.getByLabelText('Password');
const submit = () => screen.getByRole('button', { name: 'Log in' });

describe('login form validation', () => {
  it('explains each problem and does not call the server', async () => {
    const user = renderApp('/login');

    await user.click(submit());

    expect(email()).toHaveAccessibleDescription('Enter your email address');
    expect(password()).toHaveAccessibleDescription('Enter your password');
    expect(email()).toBeInvalid();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('moves focus to the first field with a problem', async () => {
    const user = renderApp('/login');
    await user.type(email(), 'asha@example.com');

    await user.click(submit());

    expect(password()).toHaveFocus();
  });

  it('clears a field error once that field is edited', async () => {
    const user = renderApp('/login');
    await user.click(submit());

    await user.type(email(), 'a');

    // aria-invalid is the form's verdict; toBeInvalid() would add the browser's own email check.
    expect(email()).toHaveAttribute('aria-invalid', 'false');
    expect(password()).toHaveAttribute('aria-invalid', 'true');
  });
});

async function logIn(user: ReturnType<typeof renderApp>) {
  await user.type(email(), 'asha@example.com');
  await user.type(password(), 'secret-password');
  await user.click(submit());
}

const heading = (name: string) => screen.findByRole('heading', { name });

describe('after logging in', () => {
  beforeEach(() => {
    // Only the login call gets a session; the events page then asks for its list.
    fetchMock.mockImplementation(async (url) =>
      jsonResponse(String(url).endsWith('/login') ? { token: 'abc', user: normalUser } : []),
    );
  });

  it('goes to the events dashboard', async () => {
    await logIn(renderApp('/login'));

    expect(await heading('Events')).toBeInTheDocument();
  });

  it('returns to the page the visitor first asked for', async () => {
    await logIn(renderApp('/bookings'));

    expect(await heading('My bookings')).toBeInTheDocument();
  });

  it('skips the form for someone already logged in', async () => {
    renderApp('/login', normalUser);

    expect(await heading('Events')).toBeInTheDocument();
  });

  it('treats the home address as the dashboard', async () => {
    renderApp('/', normalUser);

    expect(await heading('Events')).toBeInTheDocument();
  });
});

describe('while and after the server answers', () => {
  it('disables the button and says it is working', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));

    await logIn(renderApp('/login'));

    expect(screen.getByRole('button', { name: 'Logging in…' })).toBeDisabled();
  });

  it("shows the server's message and lets the user try again", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' }, 401),
    );

    await logIn(renderApp('/login'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(submit()).toBeEnabled();
  });
});
