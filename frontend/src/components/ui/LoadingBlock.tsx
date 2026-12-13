export function LoadingBlock({ label }: { label: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="h-64 rounded-ticket bg-line motion-safe:animate-pulse" />
    </div>
  );
}
