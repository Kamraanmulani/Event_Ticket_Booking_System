import type { ReactNode } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';

interface PageHeaderProps {
  title: string;
  description?: string;
  /** The page's main action, beside the heading. */
  action?: ReactNode;
}

/** Every page starts the same way, and the tab is named after its heading. */
export function PageHeader({ title, description, action }: PageHeaderProps) {
  usePageTitle(title);

  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-4xl font-extrabold">{title}</h1>
        {description && <p className="mt-2 text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
