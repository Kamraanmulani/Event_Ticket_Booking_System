import { type ReactNode, useEffect, useId, useRef } from 'react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A native modal <dialog>: the browser traps focus, handles Escape and dims the page. */
export function Modal({ title, onClose, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    // Closing, not just removing it, returns focus to where it was.
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      // A close event from a dialog that has since reopened (React strict mode) is ignored.
      onClose={(event) => !event.currentTarget.open && onClose()}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-ticket bg-surface p-6 text-ink shadow-lift backdrop:bg-ink/60 sm:p-8"
    >
      <h2 id={titleId} className="text-2xl font-bold wrap-anywhere">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
