import type { CalculatorState, Item } from '../types';
type Action =
    | { type: 'edit'; expression: string }
    | { type: 'save'; entry: Item }
    | { type: 'remove'; id: number };

export function reducer(
    state: CalculatorState,
    action: Action
): CalculatorState {
    switch (action.type) {
        case 'edit':
            return { ...state, lastExpression: action.expression };
        case 'save':
            return {
                lastExpression: '',
                items: [action.entry, ...state.items],
            };
        case 'remove':
            return {
                ...state,
                items: state.items.filter((item) => item.id !== action.id),
            };
    }
}
