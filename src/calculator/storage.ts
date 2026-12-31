import type { CalculatorState, Item } from '../types';

const key = 'recalculatorState';
function isItem(value: unknown): value is Item {
    return (
        typeof value === 'object' &&
        value !== null &&
        'id' in value &&
        Number.isSafeInteger(value.id) &&
        'expression' in value &&
        typeof value.expression === 'string' &&
        'result' in value &&
        Number.isFinite(value.result)
    );
}

export function load() {
    const empty: CalculatorState = { items: [], lastExpression: '' };
    try {
        const raw = localStorage.getItem(key);
        if (raw === null) return { state: empty, available: true };
        const data: { items?: unknown; lastExpression?: unknown } | null =
            JSON.parse(raw);
        if (
            Array.isArray(data?.items) &&
            typeof data.lastExpression === 'string'
        ) {
            const ids = new Set<number>();
            const items = data.items.filter((item): item is Item => {
                if (!isItem(item) || ids.has(item.id)) return false;
                ids.add(item.id);
                return true;
            });
            // Show recoverable entries without overwriting the original history.
            const state: CalculatorState = {
                items,
                lastExpression: data.lastExpression,
            };
            return { state, available: items.length === data.items.length };
        }
    } catch {
        // Storage can be disabled or contain malformed JSON.
    }
    return { state: empty, available: false };
}

export function persist(
    state: CalculatorState,
    result: number | null,
    onFailure: () => void
) {
    try {
        localStorage.setItem(
            key,
            JSON.stringify({ ...state, lastResult: result ?? 0 })
        );
    } catch {
        onFailure();
    }
}
