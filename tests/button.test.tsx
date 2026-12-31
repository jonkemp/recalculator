import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Button } from '../src/components/ui/button';

it('keeps link semantics when rendering a button as a child', () => {
    const view = render(
        <Button asChild>
            <a href="#history">History</a>
        </Button>
    );
    expect(view.getByRole('link').getAttribute('href')).toBe('#history');
    expect(view.queryByRole('button')).toBeNull();
    view.unmount();
});
