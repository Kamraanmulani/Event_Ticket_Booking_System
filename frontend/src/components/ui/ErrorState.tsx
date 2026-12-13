interface ErrorStateProps {
  title: string;
  message: string;
  onRetry: () => void;
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="rounded-ticket bg-danger/10 px-6 py-12 text-center">
      <h2 className="text-2xl font-bold text-danger">{title}</h2>
      <p className="mt-2">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 cursor-pointer rounded-control bg-brand px-5 py-2.5 font-semibold text-surface hover:bg-brand-strong"
      >
        Try again
      </button>
    </div>
  );
}
