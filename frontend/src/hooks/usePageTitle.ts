import { useEffect } from 'react';

/** Names the browser tab, so tabs and history entries can be told apart. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Event Tickets`;
  }, [title]);
}
