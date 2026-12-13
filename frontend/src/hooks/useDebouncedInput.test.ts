import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedInput } from './useDebouncedInput';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

function setup(value = '') {
  const onCommit = vi.fn();
  const hook = renderHook(
    (props: { value: string }) => useDebouncedInput(props.value, onCommit, 300),
    { initialProps: { value } },
  );
  const type = (text: string) => act(() => hook.result.current[1](text));
  const draft = () => hook.result.current[0];
  return { ...hook, onCommit, type, draft };
}

describe('useDebouncedInput', () => {
  it('shows what is typed at once but commits only after a pause', () => {
    const { type, draft, onCommit } = setup();

    type('jazz');
    wait(299);

    expect(draft()).toBe('jazz');
    expect(onCommit).not.toHaveBeenCalled();

    wait(1);
    expect(onCommit).toHaveBeenCalledExactlyOnceWith('jazz');
  });

  it('restarts the wait on every keystroke and commits only the last value', () => {
    const { type, onCommit } = setup();

    type('j');
    wait(200);
    type('ja');
    wait(200);
    expect(onCommit).not.toHaveBeenCalled();

    wait(100);
    expect(onCommit).toHaveBeenCalledExactlyOnceWith('ja');
  });

  it('does not commit a value it already has', () => {
    const { type, onCommit } = setup('jazz');

    type('jaz');
    type('jazz');
    wait(1000);

    expect(onCommit).not.toHaveBeenCalled();
  });

  it('takes a value changed from outside, dropping what was being typed', () => {
    const { type, draft, rerender, onCommit } = setup('jazz');
    type('jazz n');

    rerender({ value: 'rock' });
    wait(1000);

    expect(draft()).toBe('rock');
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('keeps newer typing when its own committed value comes back', () => {
    const { type, draft, rerender } = setup();
    type('ja');
    wait(300);
    type('jaz');

    rerender({ value: 'ja' });

    expect(draft()).toBe('jaz');
  });
});
