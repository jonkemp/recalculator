import { expect, it } from 'vitest';
import { evaluate } from '../src/calculator/evaluate';
it.each([
    ['2+3*4', 14],
    ['(2 + 3)*4', 20],
    ['1.25 + .75', 2],
    ['2**3**2', 512],
    ['2**-2', 0.25],
    ['-3 * -2', 6],
    ['7%4', 3],
    ['12/2/3', 2],
    ['1e-3 * 1000', 1],
    ['(-2)**2', 4],
    ['1.', 1],
    ['+3 * +2', 6],
    ['('.repeat(64) + '1' + ')'.repeat(64), 1],
] as const)('evaluates %s', (input, value) =>
    expect(evaluate(input)).toBe(value)
);
it.each([
    '',
    '   ',
    '1+',
    '()',
    '2(2)',
    '1..2',
    '1 2',
    '(1',
    '1)',
    '1/0',
    '0/0',
    '1e999',
    'Math.PI',
    'true',
    '1;2',
    'globalThis.x=1',
    '3/*4*/',
    '0x10',
    '2**1024',
    '('.repeat(65) + '1' + ')'.repeat(65),
    '-'.repeat(5000) + '1',
])('rejects invalid input %#', (text) => expect(evaluate(text)).toBeNull());
