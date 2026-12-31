import { useRequestFocus } from '../calculator/events';
import Entry from './Entry';
import type { Item } from '../types';
interface Props {
    items: Item[];
    edit: (value: string) => void;
    remove: (id: number) => void;
}
export default function EntryList({ items, edit, remove }: Props) {
    const requestFocus = useRequestFocus();
    function reuse(text: string) {
        edit(text);
        requestFocus();
    }

    return (
        <ul className="list-group">
            {items.map((item) => (
                <Entry
                    key={item.id}
                    {...item}
                    remove={() => remove(item.id)}
                    updateResult={() => reuse(String(item.result))}
                    updateExpression={() => reuse(item.expression)}
                />
            ))}
        </ul>
    );
}
