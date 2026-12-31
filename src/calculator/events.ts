import { createPubSub } from 'overhead-js';
import type { Item } from '../types';

type Events = { 'calculation:saved': Readonly<Item> };

export function createCalculatorEvents() {
    const bus = createPubSub<Events>();
    return {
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
