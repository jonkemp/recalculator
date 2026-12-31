import { createCalculatorEvents } from './events';
import { useEffect, useReducer, useState } from 'react';
import { evaluate } from './evaluate';
import { load, persist } from './storage';
import { reducer } from './reducer';

export function useCalculator() {
    const [initial] = useState(load);
    const [events] = useState(createCalculatorEvents);
    useEffect(() => events.clear, [events]);
    const [state, dispatch] = useReducer(reducer, initial.state);
    const [available, setAvailable] = useState(initial.available);
    const { items, lastExpression: expression } = state;
    const result = evaluate(expression);

    useEffect(() => {
        if (available && state !== initial.state) {
            persist(state, result, () => setAvailable(false));
        }
    }, [state, result, initial, available]);

    function save() {
        if (result === null) return;
        const id = items.reduce((max, item) => Math.max(item.id, max), -1) + 1;
        const entry = { id, expression, result };
        dispatch({ type: 'save', entry });
        events.saved(entry);
        events.bus.publish('input:focus');
    }

    return {
        items,
        expression,
        result,
        available,
        save,
        bus: events.bus,
        onSaved: events.onSaved,
        edit: (expression: string) => dispatch({ type: 'edit', expression }),
        remove: (id: number) => dispatch({ type: 'remove', id }),
    };
}
