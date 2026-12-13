import { PageHeader } from '../components/layout/PageHeader';
import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="max-w-prose">
      <PageHeader title="Page not found" description="There is nothing at this address." />
      <Link
        to="/"
        className="inline-block rounded-control bg-brand px-5 py-2.5 font-semibold text-surface hover:bg-brand-strong"
      >
        Go to the home page
      </Link>
    </div>
  );
}
