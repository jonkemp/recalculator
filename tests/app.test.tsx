import { StrictMode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
    cleanup,
    fireEvent,
    render,
    screen,
    within,
} from '@testing-library/react';
import App from '../src/App';
const mount = () =>
    render(
        <StrictMode>
            <App />
        </StrictMode>
    );
const input = () => screen.getByRole<HTMLInputElement>('textbox');
const edit = (value: string) =>
    fireEvent.change(input(), { target: { value } });
const click = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));
beforeEach(() => localStorage.clear());
afterEach(cleanup);

it('previews, submits, recalls and removes an entry', () => {
    mount();
    edit('2+3*4');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
        '14'
    );
    click('Submit');
    expect(input().value).toBe('');
    click('Use Expression');
    expect(input().value).toBe('2+3*4');
    click('Use Result');
    expect(input().value).toBe('14');
    click('Remove');
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
});

it('keeps newest entries first and removes the selected one', () => {
    mount();
    for (const text of ['1+1', '3+4']) {
        edit(text);
        click('Submit');
    }
    const [first] = screen.getAllByRole('listitem');
    expect(first.textContent).toContain('3+4');
    fireEvent.click(within(first).getByText('Remove'));
    expect(screen.getByRole('listitem').textContent).toContain('1+1');
});

it('restores the existing storage format and allows current result reuse', () => {
    localStorage.setItem(
        'recalculatorState',
        JSON.stringify({
            items: [{ id: 9, expression: '8*2', result: 16 }],
            lastExpression: '5-2',
            lastResult: 3,
        })
    );
    mount();
    expect(input().value).toBe('5-2');
    expect(screen.getByRole('listitem').textContent).toContain('8*2');
    click('↓');
    expect(input().value).toBe('3');
});

it('persists edits and history across remounts', () => {
    const view = mount();
    edit('9*9');
    click('Submit');
    edit('4+5');
    view.unmount();
    mount();
    expect(input().value).toBe('4+5');
    expect(screen.getByRole('listitem').textContent).toContain('9*9');
});

it('blocks incomplete and non-finite expressions and recovers', () => {
    mount();
    for (const text of ['', '1+', '1/0']) {
        edit(text);
        expect(screen.getByText<HTMLButtonElement>('Submit').disabled).toBe(
            true
        );
    }
    edit('2+2');
    click('Submit');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
});

it('keeps unreadable storage intact while allowing session calculations', () => {
    localStorage.setItem('recalculatorState', '{');
    mount();
    edit('5*5');
    click('Submit');
    expect(screen.getByRole('status').textContent).toContain(
        'Storage unavailable'
    );
    expect(screen.getByRole('listitem').textContent).toContain('25');
    expect(localStorage.getItem('recalculatorState')).toBe('{');
});

it('keeps working if storage becomes read-only', () => {
    mount();
    const write = vi
        .spyOn(Storage.prototype, 'setItem')
        .mockImplementation(() => {
            throw new Error('quota');
        });
    try {
        edit('9*8');
        click('Submit');
        expect(screen.getByRole('listitem').textContent).toContain('72');
        expect(screen.getByRole('status')).toBeTruthy();
    } finally {
        write.mockRestore();
    }
});

it('keeps valid history visible when legacy records include a non-finite result', () => {
    const raw = JSON.stringify({
        items: [
            { id: 1, expression: '1/0', result: null },
            { id: 0, expression: '4+3', result: 7 },
        ],
        lastExpression: '2',
    });
    localStorage.setItem('recalculatorState', raw);
    mount();
    expect(screen.getByRole('listitem').textContent).toContain('4+3');
    expect(input().value).toBe('2');
    edit('9');
    expect(localStorage.getItem('recalculatorState')).toBe(raw);
});

it('returns focus to the expression after submit and either history action', () => {
    mount();
    edit('3*9');
    for (const [name, value] of [
        ['Submit', ''],
        ['Use Result', '27'],
        ['Use Expression', '3*9'],
    ]) {
        const button = screen.getByRole('button', { name });
        button.focus();
        fireEvent.click(button);
        expect(document.activeElement).toBe(input());
        expect(input().value).toBe(value);
    }
});

it('keeps focus requests inside the originating calculator', () => {
    const first = mount();
    const second = mount();
    const a = within(first.container);
    const field = a.getByRole('textbox');
    const other = within(second.container).getByRole('textbox');
    fireEvent.change(field, { target: { value: '7+1' } });
    fireEvent.click(a.getByText('Submit'));
    other.focus();
    fireEvent.click(a.getByText('Use Expression'));
    expect(document.activeElement).toBe(field);
});
