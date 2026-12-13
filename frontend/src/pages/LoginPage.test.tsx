import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockFetch } from '../test/fetchMock';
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

    expect(email()).not.toBeInvalid();
    expect(password()).toBeInvalid();
  });
});
