import { useId } from 'react';
import type { ReactNode } from 'react';
import { useDemo } from '@/components/admin/demo';

export function Section({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section className="grid gap-6 border-b pb-8 last:border-0 last:pb-0">
            <header>
                <h2>{title}</h2>
                <p className="mt-1 text-muted-foreground">{description}</p>
            </header>
            {children}
        </section>
    );
}
export function Row({
    label,
    children,
    id,
}: {
    label: string;
    children: ReactNode;
    id?: string;
}) {
    return (
        <div className="grid gap-2 md:grid-cols-[minmax(140px,256px)_minmax(0,448px)] md:items-center md:gap-4">
            <label htmlFor={id} className="font-medium">
                {label}
            </label>
            <div className="min-w-0">{children}</div>
        </div>
    );
}
export function Field({
    label,
    value = '',
    type = 'text',
    placeholder,
}: {
    label: string;
    value?: string;
    type?: string;
    placeholder?: string;
}) {
    const id = useId();
    const [current, set] = useDemo('settings.' + label, value);

    return (
        <Row label={label} id={id}>
            <input
                id={id}
                type={type}
                value={current}
                placeholder={placeholder}
                onChange={(e) => set(e.target.value)}
                className="ka-input w-full"
            />
        </Row>
    );
}
export function Toggle({
    label,
    description,
    initial = false,
}: {
    label: string;
    description: string;
    initial?: boolean;
}) {
    const id = useId(),
        [on, set] = useDemo('settings.' + label, initial);

    return (
        <Row label={label} id={id}>
            <button
                id={id}
                type="button"
                role="switch"
                aria-label={label}
                aria-checked={on}
                onClick={() => set(!on)}
                className={
                    'relative block h-5 w-11 rounded-full ' +
                    (on ? 'bg-primary' : 'bg-neutral-300')
                }
            >
                <span
                    className={
                        'absolute top-0.5 h-4 w-6 rounded-full bg-white shadow ' +
                        (on ? 'right-0.5' : 'left-0.5')
                    }
                />
            </button>
            <p className="mt-2 text-muted-foreground">{description}</p>
        </Row>
    );
}
export function Choice({
    label,
    items,
    initial,
}: {
    label: string;
    items: string[];
    initial: string;
}) {
    const id = useId(),
        [current, set] = useDemo('settings.' + label, initial);

    return (
        <Row label={label} id={id}>
            <select
                id={id}
                className="ka-input"
                value={current}
                onChange={(e) => set(e.target.value)}
            >
                {items.map((t) => (
                    <option key={t}>{t}</option>
                ))}
            </select>
        </Row>
    );
}
