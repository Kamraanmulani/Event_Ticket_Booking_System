import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, useToast } from './ToastContext';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

function Buttons() {
  const toast = useToast();
  return (
    <>
      <button onClick={() => toast.success('Booked')}>succeed</button>
      <button onClick={() => toast.error('No seats')}>fail</button>
    </>
  );
}

const setup = () =>
  render(
    <ToastProvider>
      <Buttons />
    </ToastProvider>,
  );
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('toasts', () => {
  it('announces success politely and errors at once', () => {
    setup();

    press('succeed');
    press('fail');

    expect(screen.getByRole('status')).toHaveTextContent('Booked');
    expect(screen.getByRole('alert')).toHaveTextContent('No seats');
  });

  it('goes away by itself after a few seconds', () => {
    setup();
    press('succeed');

    wait(5999);
    expect(screen.getByText('Booked')).toBeInTheDocument();

    wait(1);
    expect(screen.queryByText('Booked')).not.toBeInTheDocument();
  });

  it('can be dismissed', () => {
    setup();
    press('fail');

    press('Dismiss');

    expect(screen.queryByText('No seats')).not.toBeInTheDocument();
  });
});
