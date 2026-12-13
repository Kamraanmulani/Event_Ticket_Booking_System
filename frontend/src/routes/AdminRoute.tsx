import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';

/** Layout route: its children are only for admins. */
export function AdminRoute() {
  const { user } = useAuth();

  if (user && user.role !== 'ADMIN') return <Navigate to="/" replace />;
  if (user) return <Outlet />;
  return <ProtectedRoute />;
}
