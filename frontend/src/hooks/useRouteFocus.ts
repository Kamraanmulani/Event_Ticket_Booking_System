import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/**
 * A single page app swaps the page without the browser noticing, so keyboard and screen
 * reader users would be left where the old page was. This takes them to the new one.
 * Only the path counts: filters change the query string while the user is still typing.
 */
export function useRouteFocus<Target extends HTMLElement>() {
  const { pathname } = useLocation();
  const target = useRef<Target>(null);
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    target.current?.focus({ preventScroll: true });
    document.documentElement.scrollTop = 0;
  }, [pathname]);

  return target;
}
