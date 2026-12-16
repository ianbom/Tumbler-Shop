import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { Toaster } from '@/components/ui/sonner';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
    isAdmin = false,
}: AppLayoutProps & { isAdmin?: boolean }) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar isAdmin={isAdmin} />
            <AppContent
                variant="sidebar"
                data-admin-layout={isAdmin ? '' : undefined}
                className="min-w-0 overflow-x-clip bg-canvas text-ink selection:bg-primary selection:text-white"
            >
                <AppSidebarHeader breadcrumbs={breadcrumbs} isAdmin={isAdmin} />
                {children}
                <Toaster />
            </AppContent>
        </AppShell>
    );
}
