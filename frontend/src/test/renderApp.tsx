import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router';
import { App } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { saveSession } from '../services/sessionStorage';
import type { User } from '../types/user';

/** Stands in for the browser's back button, which jsdom's memory history has no control for. */
function BrowserBack() {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(-1)}>
      Browser back
    </button>
  );
}

/** Renders the whole app at an address, logged in as the given user if there is one. */
export function renderApp(path: string, user?: User) {
  if (user) saveSession({ token: 'abc', user });

  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <App />
        <BrowserBack />
      </MemoryRouter>
    </AuthProvider>,
  );
  return userEvent.setup();
}
