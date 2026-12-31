import { act, within } from '@testing-library/react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

vi.mock('react-dom/client', { spy: true });

it('mounts the calculator in the page root', async () => {
    const container = document.createElement('div');
    container.id = 'root';
    document.body.append(container);
    try {
        await act(async () => {
            await import('../src/main');
        });
        expect(within(container).getByRole('textbox')).toBeTruthy();
    } finally {
        const root = vi.mocked(createRoot).mock.results[0]?.value;
        if (root) act(() => root.unmount());
        container.remove();
    }
});
