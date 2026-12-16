import * as Dialog from '@radix-ui/react-dialog';
import * as Popover from '@radix-ui/react-dropdown-menu';
import { Ellipsis, Search, Star, X } from 'lucide-react';
import { Children, isValidElement } from 'react';
import type { ReactNode } from 'react';

export function Avatar({ id = 0, size = 36 }: { id?: number; size?: number }) {
    return (
        <img
            src={'/img/admin/person' + (id % 10) + '.webp'}
            alt=""
            style={{ width: size, height: size }}
            className="shrink-0 rounded-full object-cover"
        />
    );
}
export function Item({ id, size = 40 }: { id: number; size?: number }) {
    return (
        <img
            src={'/img/admin/item' + (id % 11) + '.webp'}
            alt=""
            style={{ width: size, height: size }}
            className="shrink-0 rounded-xl object-cover"
        />
    );
}
export function Stars({ rating = 5 }: { rating?: number }) {
    return (
        <span className="inline-flex gap-1" aria-label={rating + ' of 5'}>
            {Array.from({ length: 5 }, (_, i) => (
                <Star
                    key={i}
                    size={16}
                    fill={i < rating ? 'currentColor' : 'none'}
                />
            ))}
        </span>
    );
}
export function Menu({
    trigger,
    children,
    label = 'More options',
    className = 'ka-icon',
}: {
    trigger?: ReactNode;
    children: ReactNode;
    label?: string;
    className?: string;
}) {
    return (
        <Popover.Root modal={false}>
            <Popover.Trigger className={className} aria-label={label}>
                {trigger ?? <Ellipsis />}
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Content
                    align="end"
                    sideOffset={6}
                    collisionPadding={10}
                    className="ka-menu"
                >
                    {Children.map(children, (c) =>
                        isValidElement(c) ? (
                            <Popover.Item asChild>{c}</Popover.Item>
                        ) : (
                            c
                        ),
                    )}
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
}
export function Modal({
    title,
    close,
    children,
}: {
    title: string;
    close: () => void;
    children: ReactNode;
}) {
    return (
        <Dialog.Root
            open
            onOpenChange={(open) => {
                if (!open) {
                    close();
                }
            }}
        >
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
                <Dialog.Content
                    aria-describedby={undefined}
                    className="ka fixed top-1/2 left-1/2 z-[60] grid max-h-[90dvh] w-[min(460px,94vw)] -translate-1/2 gap-4 overflow-auto rounded-[26px] bg-white p-6"
                >
                    <div className="ka-title">
                        <Dialog.Title className="text-lg">{title}</Dialog.Title>
                        <Dialog.Close className="ka-icon" aria-label="Close">
                            <X />
                        </Dialog.Close>
                    </div>
                    {children}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
export function Tabs({
    items,
    value,
    onChange,
}: {
    items: string[];
    value: string;
    onChange: (v: string) => void;
}) {
    return (
        <div className="ka-tabs">
            {items.map((t) => (
                <button
                    type="button"
                    key={t}
                    aria-pressed={value === t}
                    onClick={() => onChange(t)}
                >
                    {t}
                </button>
            ))}
        </div>
    );
}
export function Find({
    value,
    onChange,
    label = 'Search',
}: {
    value: string;
    onChange: (v: string) => void;
    label?: string;
}) {
    return (
        <label className="relative block min-w-0">
            <Search
                className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                size={16}
            />
            <input
                className="ka-input w-full pl-9"
                type="search"
                aria-label={label}
                placeholder={label}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </label>
    );
}
