import Entry from './Entry';
import type { Item } from '../types';
interface Props {
    items: Item[];
    edit: (value: string) => void;
    remove: (id: number) => void;
}
export default function EntryList({ items, edit, remove }: Props) {
    return (
        <ul className="list-group">
            {items.map((item) => (
                <Entry
                    key={item.id}
                    {...item}
                    remove={() => remove(item.id)}
                    updateResult={() => edit(String(item.result))}
                    updateExpression={() => edit(item.expression)}
                />
            ))}
        </ul>
    );
}
