import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { AuthProvider } from '../context/AuthContext';
import { saveSession } from '../services/sessionStorage';
import type { User } from '../types/user';

function LoginProbe() {
  const state = useLocation().state as { from?: { pathname: string; search: string } } | null;
  return (
    <p>
      Login page, came from {state?.from?.pathname}
      {state?.from?.search}
    </p>
  );
}

/** Visits /secret behind the guard, as the given user or as a visitor. */
export function renderGuarded(guard: ReactElement, user: User | null) {
  if (user) saveSession({ token: 'abc', user });

  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/secret?tab=2']}>
        <Routes>
          <Route element={guard}>
            <Route path="/secret" element={<p>Secret page</p>} />
          </Route>
          <Route path="/login" element={<LoginProbe />} />
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}
