import { usePage } from '@inertiajs/react';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    const isAdmin = /^\/admin(?:[/?#]|$)/.test(usePage().url);

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs} isAdmin={isAdmin}>
            {children}
        </AppLayoutTemplate>
    );
}
