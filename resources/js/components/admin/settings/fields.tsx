import type { ReactNode } from 'react';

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
                <h2 className="font-semibold">{title}</h2>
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
    error,
}: {
    label: string;
    children: ReactNode;
    id?: string;
    error?: string;
}) {
    return (
        <div className="grid gap-2 md:grid-cols-[minmax(140px,256px)_minmax(0,448px)] md:items-center md:gap-4">
            <label htmlFor={id} className="font-medium">
                {label}
            </label>
            <div className="min-w-0">
                {children}
                {error && (
                    <p role="alert" className="mt-1 text-sm text-destructive">
                        {error}
                    </p>
                )}
            </div>
        </div>
    );
}
