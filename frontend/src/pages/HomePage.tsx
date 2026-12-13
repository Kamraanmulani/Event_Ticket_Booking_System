export function HomePage() {
  return (
    <article className="mx-auto max-w-md overflow-hidden rounded-ticket bg-surface shadow-lift">
      <div className="p-6 sm:p-8">
        <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">Your seat is waiting</h1>
        <p className="mt-4 text-lg text-muted">Concerts, conferences, sports and theatre.</p>
      </div>
      <p className="ticket-tear p-6 text-muted sm:px-8">
        Event listings and booking are being built.
      </p>
    </article>
  );
}
