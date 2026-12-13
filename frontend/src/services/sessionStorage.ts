import type { Session } from '../types/user';

const KEY = 'event-tickets.session';

export function saveSession(session: Session): void {
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(KEY);
}

/** The saved session, or null. Anything unreadable is removed rather than trusted. */
export function loadSession(): Session | null {
  const saved = localStorage.getItem(KEY);
  if (saved === null) return null;

  const session = parseSession(saved);
  if (!session) clearSession();
  return session;
}

function parseSession(saved: string): Session | null {
  try {
    const value = JSON.parse(saved) as Partial<Session> | null;
    const isComplete = typeof value?.token === 'string' && typeof value.user?.role === 'string';
    return isComplete ? (value as Session) : null;
  } catch {
    return null;
  }
}
