import { createContext, useContext, useState } from 'react';
import type { Dispatch, SetStateAction, ReactNode } from 'react';
import { toast } from 'sonner';

type State = Record<string, unknown>;
const Demo = createContext<[State, Dispatch<SetStateAction<State>>] | null>(
    null,
);
export function DemoProvider({ children }: { children: ReactNode }) {
    const state = useState<State>({});

    return <Demo.Provider value={state}>{children}</Demo.Provider>;
}
export function useDemo<T>(
    key: string,
    initial: T,
): [T, Dispatch<SetStateAction<T>>] {
    const context = useContext(Demo);

    if (!context) {
        throw new Error('Missing demo layout');
    }

    const [state, set] = context;

    return [
        (state[key] ?? initial) as T,
        (update) =>
            set((prev) => ({
                ...prev,
                [key]:
                    typeof update === 'function'
                        ? (update as (v: T) => T)((prev[key] ?? initial) as T)
                        : update,
            })),
    ];
}
export function notify(message: string) {
    toast(message);
}
export function exportRows(name: string, rows: (string | number)[][]) {
    const csv = rows
        .map((row) =>
            row
                .map((v) => {
                    const s = String(v);

                    return (
                        '"' +
                        (/^[=+@\-\t\r]/.test(s) ? "'" : '') +
                        s.replaceAll('"', '""') +
                        '"'
                    );
                })
                .join(','),
        )
        .join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
        new Blob([csv], { type: 'text/csv;charset=utf-8' }),
    );
    a.download = name + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
