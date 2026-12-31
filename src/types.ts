export interface Item {
    id: number;
    expression: string;
    result: number;
}

export interface CalculatorState {
    items: Item[];
    lastExpression: string;
}
