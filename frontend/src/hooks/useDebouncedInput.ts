import { useEffect, useRef, useState } from 'react';

/**
 * A text field's own copy of a value that lives elsewhere. Typing shows at once and is
 * committed after a pause; a change from outside (back button, clear) replaces the copy.
 */
export function useDebouncedInput(value: string, onCommit: (next: string) => void, delay = 300) {
  const [draft, setDraft] = useState(value);
  const [seen, setSeen] = useState(value);
  const [committed, setCommitted] = useState(value);

  if (value !== seen) {
    setSeen(value);
    // Our own commit coming back must not undo what was typed since.
    if (value !== committed) setDraft(value);
    setCommitted(value);
  }

  // Held in a ref so a new callback on each render does not restart the wait.
  const commit = useRef(onCommit);
  useEffect(() => {
    commit.current = onCommit;
  });

  useEffect(() => {
    if (draft === value) return;

    const timer = setTimeout(() => {
      setCommitted(draft);
      commit.current(draft);
    }, delay);
    return () => clearTimeout(timer);
  }, [draft, value, delay]);

  return [draft, setDraft] as const;
}
