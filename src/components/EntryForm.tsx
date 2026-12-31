import { useRef } from 'react';
import { useFocusRequest } from '../calculator/events';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
interface Props {
    expression: string;
    result: number | null;
    edit: (text: string) => void;
    save: () => void;
}
export default function EntryForm({ expression, result, edit, save }: Props) {
    const input = useRef<HTMLInputElement>(null);
    useFocusRequest(() => input.current?.focus());

    const invalid = result === null && expression.trim() !== '';
    return (
        <div className="mb-3">
            <h1 className="mb-2 scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl">
                {result ?? (invalid ? '—' : 0)}{' '}
                <Button
                    className="inline-block align-middle"
                    title="Use current result"
                    disabled={result === null}
                    type="button"
                    onClick={() => edit(String(result))}
                >
                    ↓
                </Button>
            </h1>
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    save();
                }}
            >
                <div className="mr-sm-2 mb-2">
                    <Input
                        ref={input}
                        aria-label="Expression"
                        aria-invalid={invalid}
                        aria-describedby={
                            invalid ? 'expression-error' : undefined
                        }
                        value={expression}
                        onChange={(event) => edit(event.target.value)}
                    />
                    {invalid && (
                        <p id="expression-error">
                            Enter a complete arithmetic expression with a finite
                            result.
                        </p>
                    )}
                </div>
                <Button
                    className="mb-2"
                    type="submit"
                    disabled={result === null}
                >
                    Submit
                </Button>
            </form>
        </div>
    );
}
