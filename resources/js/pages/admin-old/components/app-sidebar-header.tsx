import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
    isAdmin = false,
}: {
    breadcrumbs?: BreadcrumbItemType[];
    isAdmin?: boolean;
}) {
    return (
        <header className="flex min-h-14 shrink-0 items-center gap-3 border-b border-hairline bg-background px-4 py-2 text-ink sm:px-6">
            <SidebarTrigger
                aria-label="Buka atau tutup navigasi"
                className="size-11 shrink-0 border border-input text-primary hover:bg-surface-soft hover:text-primary"
            />
            <div className="min-w-0 text-sm font-medium">
                {isAdmin && breadcrumbs.length === 0 ? (
                    'Panel admin'
                ) : (
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                )}
            </div>
        </header>
    );
}
