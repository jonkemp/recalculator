import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useCalculator } from '../src/calculator/useCalculator';

beforeEach(() => localStorage.clear());
afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

it('only emits valid submissions on the owning calculator and supports cleanup', () => {
    const a = renderHook(useCalculator);
    const b = renderHook(useCalculator);
    const first = vi.fn();
    const other = vi.fn();
    const off = a.result.current.onSaved(first);
    b.result.current.onSaved(other);
    act(() => a.result.current.edit('2+'));
    act(() => a.result.current.save());
    act(() => a.result.current.edit('2+3'));
    expect(first).not.toHaveBeenCalled();
    act(() => a.result.current.save());
    expect(first).toHaveBeenCalledExactlyOnceWith({
        id: 0,
        expression: '2+3',
        result: 5,
    });
    expect(other).not.toHaveBeenCalled();
    off();
    act(() => a.result.current.edit('4'));
    act(() => a.result.current.save());
    expect(first).toHaveBeenCalledTimes(1);
});

it('preserves history and delivers to later listeners after failures', async () => {
    const { result } = renderHook(useCalculator);
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    result.current.onSaved(() => {
        throw new Error('sync');
    });
    result.current.onSaved(async () => {
        throw new Error('async');
    });
    const received = vi.fn();
    result.current.onSaved(received);
    act(() => result.current.edit('6*7'));
    await act(async () => {
        result.current.save();
    });
    expect(log).toHaveBeenCalledTimes(2);
    expect(received).toHaveBeenCalledTimes(1);
    expect(result.current.items[0].result).toBe(42);
    expect(result.current.expression).toBe('');
    expect(
        JSON.parse(localStorage.getItem('recalculatorState')!).items[0].result
    ).toBe(42);
});

it('reports a pending rejection once after unsubscribing without interrupting focus', async () => {
    const { result } = renderHook(useCalculator);
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failure = new Error('delayed failure');
    let reject!: (error: Error) => void;
    const pending = new Promise<void>((_, fail) => {
        reject = fail;
    });
    const listener = vi.fn(() => pending);
    const focus = vi.fn();
    result.current.bus.subscribe('input:focus', focus);
    const off = result.current.onSaved(listener);

    act(() => result.current.edit('4'));
    act(() => result.current.save());
    off();
    act(() => result.current.edit('5'));
    act(() => result.current.save());

    expect(focus).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenCalledOnce();
    expect(log).not.toHaveBeenCalled();
    reject(failure);
    await Promise.resolve();
    expect(log).toHaveBeenCalledExactlyOnceWith(
        'Calculation listener failed',
        failure
    );
});

it('does not allow an observer to mutate saved items', () => {
    const { result } = renderHook(useCalculator);
    const entries: unknown[] = [];
    result.current.onSaved((entry) => {
        entries.push(entry);
    });
    act(() => result.current.edit('1+1'));
    act(() => result.current.save());
    expect(Object.isFrozen(entries[0])).toBe(true);
    expect(entries[0]).not.toBe(result.current.items[0]);
});

it('requests focus only for accepted calculations and cleans up on unmount', () => {
    const { result, unmount } = renderHook(useCalculator);
    const { bus } = result.current;
    const focus = vi.fn();
    bus.subscribe('input:focus', focus);
    act(() => result.current.edit('2+'));
    act(() => result.current.save());
    expect(focus).not.toHaveBeenCalled();
    act(() => result.current.edit('2+2'));
    act(() => result.current.save());
    expect(focus).toHaveBeenCalledTimes(1);
    unmount();
    expect(bus.size('input:focus')).toBe(0);
});
