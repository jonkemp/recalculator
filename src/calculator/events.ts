import { createPubSub } from 'overhead-js';
import { createOverhead } from 'overhead-js/react';
import type { Item } from '../types';

type Events = {
    'input:focus': void;
    'calculation:saved': Readonly<Item>;
};

const Calculator = createOverhead<Events>();
export const CalculatorProvider = Calculator.Provider;

// Keep saved-event subscriptions behind onSaved's per-listener error handling.
export function useRequestFocus() {
    return Calculator.usePublish('input:focus');
}

export function useFocusRequest(focus: () => void) {
    Calculator.useSubscription('input:focus', focus);
}

export function createCalculatorEvents() {
    const bus = createPubSub<Events>();
    return {
        bus,
        onSaved(listener: (entry: Readonly<Item>) => void) {
            // Isolate each listener, including rejected promises, before the bus calls the next one.
            return bus.subscribe('calculation:saved', async (entry) => {
                try {
                    await listener(entry);
                } catch (error) {
                    console.error('Calculation listener failed', error);
                }
            });
        },
        saved(entry: Item) {
            bus.publish('calculation:saved', Object.freeze({ ...entry }));
        },
        clear: () => bus.clear(),
    };
}
