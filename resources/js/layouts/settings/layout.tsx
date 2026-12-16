import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { dashboard } from '@/routes';

export default function SettingsLayout({ children }: PropsWithChildren) {
    return (
        <div className="mx-auto max-w-6xl px-4 py-6">
            <Link className="mb-6 inline-block underline" href={dashboard()}>
                Back to dashboard
            </Link>
            <Heading title="My account" />
            <section className="max-w-xl space-y-12">{children}</section>
        </div>
    );
}
