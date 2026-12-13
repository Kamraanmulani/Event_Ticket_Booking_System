import { Link, useLocation } from 'react-router';

/** Moves between login and register without forgetting where the visitor was going. */
export function SwitchAuthLink({ to, children }: { to: string; children: string }) {
  const { state } = useLocation();

  return (
    <Link to={to} state={state} className="font-semibold text-brand underline underline-offset-4">
      {children}
    </Link>
  );
}
