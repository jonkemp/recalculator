// Only decimal literals, grouping and arithmetic operators are part of the grammar.
const precedence = new Map([
    ['+', 1],
    ['-', 1],
    ['*', 2],
    ['/', 2],
    ['%', 2],
    ['**', 4],
]);
const invalid = new Error('Invalid arithmetic');

export function evaluate(expression: string): number | null {
    if (expression.length > 1024) return null;
    const tokens =
        expression.match(/(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|\*\*|\S/g) ?? [];
    let index = 0;
    function parse(minimum: number, depth: number): number {
        if (depth > 64) throw invalid;
        const token = tokens[index++];
        let left: number;
        if (token === '(') {
            left = parse(1, depth + 1);
            if (tokens[index++] !== ')') throw invalid;
        } else if (token === '+' || token === '-') {
            left = (token === '-' ? -1 : 1) * parse(3, depth + 1);
        } else {
            left = Number(token);
            if (!Number.isFinite(left)) throw invalid;
        }
        while (true) {
            const operator = tokens[index];
            const rank = precedence.get(operator);
            if (!rank || rank < minimum) return left;
            index++;
            // Powers associate to the right. All other binary operators associate to the left.
            const right = parse(operator === '**' ? rank : rank + 1, depth + 1);
            switch (operator) {
                case '+':
                    left += right;
                    break;
                case '-':
                    left -= right;
                    break;
                case '*':
                    left *= right;
                    break;
                case '/':
                    left /= right;
                    break;
                case '%':
                    left %= right;
                    break;
                case '**':
                    left **= right;
                    break;
            }
            if (!Number.isFinite(left)) throw invalid;
        }
    }
    try {
        const result = parse(1, 0);
        return index === tokens.length ? result : null;
    } catch (error) {
        if (error !== invalid) throw error;
        return null;
    }
}
