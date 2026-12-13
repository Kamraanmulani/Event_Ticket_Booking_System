import { type ReactNode, useState } from 'react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
  busyLabel: string;
  cancelLabel: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  children: ReactNode;
}

/** Asks before an action that cannot be undone. */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const [isBusy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    await props.onConfirm();
    setBusy(false);
  }

  return (
    <Modal title={props.title} onClose={props.onCancel}>
      <div className="mt-3 text-muted">{props.children}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={props.onCancel}
          className="cursor-pointer rounded-control px-5 py-2.5 font-semibold text-brand hover:bg-brand-soft"
        >
          {props.cancelLabel}
        </button>
        <button
          type="button"
          disabled={isBusy}
          onClick={confirm}
          className="cursor-pointer rounded-control bg-danger px-5 py-2.5 font-semibold text-surface hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
        >
          {isBusy ? props.busyLabel : props.confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
