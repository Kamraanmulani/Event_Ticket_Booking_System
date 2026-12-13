import { NavLink } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import type { User } from '../../types/user';

const itemClass =
  'rounded-control px-3 py-2 font-semibold hover:bg-surface/10 focus-visible:outline-accent';

function NavItem({ to, children }: { to: string; children: string }) {
  return (
    <li>
      <NavLink
        to={to}
        className={({ isActive }) => `${itemClass} block ${isActive ? 'text-accent' : ''}`}
      >
        {children}
      </NavLink>
    </li>
  );
}

function linksFor(user: User | null): [to: string, label: string][] {
  if (!user) {
    return [
      ['/login', 'Log in'],
      ['/register', 'Register'],
    ];
  }
  const links: [string, string][] = [
    ['/events', 'Events'],
    ['/bookings', 'My Bookings'],
  ];
  return user.role === 'ADMIN' ? [...links, ['/admin/events', 'Admin']] : links;
}

export function NavBar() {
  const { user, logout } = useAuth();

  return (
    <nav aria-label="Main" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <ul className="-mx-3 flex flex-wrap sm:mx-0">
        {linksFor(user).map(([to, label]) => (
          <NavItem key={to} to={to}>
            {label}
          </NavItem>
        ))}
      </ul>
      {user && (
        <div className="ml-auto flex items-center gap-3">
          <span className="max-w-40 truncate text-surface/75">{user.name}</span>
          <button
            type="button"
            onClick={logout}
            className={`${itemClass} cursor-pointer border border-surface/50`}
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
