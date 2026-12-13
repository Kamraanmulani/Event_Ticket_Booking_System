import { useId } from 'react';

interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
}

const buttonClass =
  'size-11 cursor-pointer rounded-control border border-brand text-2xl font-semibold text-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:border-line disabled:text-muted/50 disabled:hover:bg-transparent';

export function QuantityStepper({ value, max, onChange }: QuantityStepperProps) {
  const labelId = useId();

  return (
    <div className="flex items-center justify-between gap-4">
      <span id={labelId} className="font-semibold">
        Tickets
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="One ticket fewer"
          disabled={value <= 1}
          onClick={() => onChange(value - 1)}
          className={buttonClass}
        >
          −
        </button>
        <output aria-labelledby={labelId} className="w-12 text-center text-2xl font-bold">
          {value}
        </output>
        <button
          type="button"
          aria-label="One ticket more"
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className={buttonClass}
        >
          +
        </button>
      </div>
    </div>
  );
}
