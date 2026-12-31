import { CalculatorProvider } from './calculator/events';
import EntryForm from './components/EntryForm';
import EntryList from './components/EntryList';
import { useCalculator } from './calculator/useCalculator';

export default function App() {
    const { bus, items, expression, result, edit, save, remove, available } =
        useCalculator();
    return (
        <CalculatorProvider bus={bus}>
            <div className="mx-auto w-full px-[15px]">
                <h3 className="mt-8 scroll-m-20 text-2xl font-semibold tracking-tight">
                    Recalculator
                </h3>
                {!available && (
                    <p role="status">
                        Storage unavailable or unreadable. Changes will only
                        last until you reload.
                    </p>
                )}
                <EntryForm
                    expression={expression}
                    result={result}
                    edit={edit}
                    save={save}
                />
                <EntryList items={items} edit={edit} remove={remove} />
            </div>
        </CalculatorProvider>
    );
}
