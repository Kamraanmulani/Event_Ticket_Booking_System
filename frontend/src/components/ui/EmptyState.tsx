export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-ticket border-2 border-dashed border-line px-6 py-16 text-center">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-2 text-muted">{message}</p>
    </div>
  );
}
