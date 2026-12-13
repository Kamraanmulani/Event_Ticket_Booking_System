import { type Location, Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';

/**
 * Layout route for login and register. Once there is a user, including right after they
 * submit the form, it moves on to the page they first asked for.
 */
export function GuestRoute() {
  const { user } = useAuth();
  const state = useLocation().state as { from?: Location } | null;

  if (user) return <Navigate to={state?.from ?? '/events'} replace />;
  return <Outlet />;
}
