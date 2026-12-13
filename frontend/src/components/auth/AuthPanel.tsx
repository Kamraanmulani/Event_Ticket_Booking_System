import type { ReactNode } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';

interface AuthPanelProps {
  title: string;
  children: ReactNode;
  /** Shown on the stub, below the tear line. */
  footer: ReactNode;
}

export function AuthPanel({ title, children, footer }: AuthPanelProps) {
  usePageTitle(title);
  return (
    <section className="mx-auto max-w-md overflow-hidden rounded-ticket bg-surface shadow-lift">
      <div className="p-6 sm:p-8">
        <h1 className="mb-6 text-3xl font-extrabold">{title}</h1>
        {children}
      </div>
      <p className="ticket-tear px-6 py-5 text-muted sm:px-8">{footer}</p>
    </section>
  );
}
