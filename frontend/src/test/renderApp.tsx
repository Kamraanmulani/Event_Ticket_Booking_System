import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { saveSession } from '../services/sessionStorage';
import type { User } from '../types/user';

/** Renders the whole app at an address, logged in as the given user if there is one. */
export function renderApp(path: string, user?: User) {
  if (user) saveSession({ token: 'abc', user });

  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </AuthProvider>,
  );
  return userEvent.setup();
}
