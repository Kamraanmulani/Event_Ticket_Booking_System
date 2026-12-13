import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="max-w-prose">
      <h1 className="text-4xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-muted">There is nothing at this address.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-control bg-brand px-5 py-2.5 font-semibold text-surface hover:bg-brand-strong"
      >
        Go to the home page
      </Link>
    </div>
  );
}
