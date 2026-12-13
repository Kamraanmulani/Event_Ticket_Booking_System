import { Link, Outlet } from 'react-router';
import { useRouteFocus } from '../../hooks/useRouteFocus';
import { NavBar } from './NavBar';

export function AppLayout() {
  const main = useRouteFocus<HTMLElement>();

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <header className="bg-ink text-surface">
        <div className="mx-auto flex min-h-16 max-w-page flex-wrap items-center gap-x-8 gap-y-1 px-4 py-2 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-xl font-bold focus-visible:outline-accent"
          >
            <img src="/favicon.svg" alt="" className="size-8" />
            Event Tickets
          </Link>
          <div className="min-w-0 grow">
            <NavBar />
          </div>
        </div>
      </header>
      <main
        ref={main}
        id="main"
        tabIndex={-1}
        className="outline-none mx-auto w-full max-w-page flex-1 px-4 py-10 sm:px-6 sm:py-14"
      >
        <Outlet />
      </main>
    </div>
  );
}
