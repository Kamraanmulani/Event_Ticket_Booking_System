import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';

type Tone = 'success' | 'error';

interface Toast {
  id: number;
  tone: Tone;
  message: string;
}

interface ToastValue {
  success: (message: string) => void;
  error: (message: string) => void;
}

const LIFETIME_MS = 6000;
const toneClass: Record<Tone, string> = { success: 'bg-success', error: 'bg-danger' };
const ToastContext = createContext<ToastValue | null>(null);
let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const value = useMemo(() => {
    const show = (tone: Tone) => (message: string) =>
      setToasts((current) => [...current, { id: ++nextId, tone, message }]);
    return { success: show('success'), error: show('error') };
  }, []);

  const dismiss = (id: number) =>
    setToasts((current) => current.filter((toast) => toast.id !== id));

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed inset-x-4 bottom-4 z-20 flex flex-col items-end gap-3">
        {toasts.map((toast) => (
          <ToastMessage key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastMessage({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
  const { id, tone, message } = toast;

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), LIFETIME_MS);
    return () => clearTimeout(timer);
    // The timer belongs to the toast, so a new onDismiss must not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex w-full max-w-sm items-start gap-3 rounded-control px-4 py-3 font-medium text-surface shadow-lift motion-safe:animate-[rise-in_180ms_ease-out] ${toneClass[tone]}`}
    >
      <p className="grow wrap-anywhere">{message}</p>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => onDismiss(id)}
        className="cursor-pointer rounded-control px-2 text-xl leading-6 focus-visible:outline-accent"
      >
        ×
      </button>
    </div>
  );
}

export function useToast(): ToastValue {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast must be used inside ToastProvider');
  return value;
}
