interface SubmitButtonProps {
  label: string;
  busyLabel: string;
  isBusy: boolean;
}

export function SubmitButton({ label, busyLabel, isBusy }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isBusy}
      className="w-full rounded-control bg-brand px-5 py-3 font-semibold text-surface hover:bg-brand-strong disabled:cursor-wait disabled:opacity-70"
    >
      {isBusy ? busyLabel : label}
    </button>
  );
}
