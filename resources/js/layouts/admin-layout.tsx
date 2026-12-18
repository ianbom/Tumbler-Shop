import { Head, Link, usePage } from '@inertiajs/react';
import {
    Boxes,
    ChartNoAxesColumn,
    Images,
    LayoutDashboard,
    LayoutGrid,
    MailCheck,
    Package,
    PanelLeft,
    ShoppingCart,
    TicketPercent,
    Users,
    Zap,
    Settings,
} from 'lucide-react';
import { useState } from 'react';
import type { PropsWithChildren } from 'react';
import { Toaster } from 'sonner';
import { DemoProvider } from '@/components/admin/demo';
import { Menu } from '@/components/admin/shared';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { logout } from '@/routes';
import admin from '@/routes/admin';

const groups = {
    Overview: [
        ['Dashboard', LayoutDashboard, admin.dashboard.url()],
        ['Analytics', ChartNoAxesColumn, admin.analytics.index.url()],
    ],
    Sales: [
        ['Orders', ShoppingCart, admin.orders.index.url()],
        ['Customers', Users, admin.customers.index.url()],
        ['Flash Sale', Zap, admin.flashSales.index.url()],
        ['Vouchers', TicketPercent, admin.vouchers.index.url()],
    ],
    Catalog: [
        ['Products', Package, admin.products.index.url()],
        ['Product Variants', Boxes, admin.productVariants.index.url()],
        ['Categories', LayoutGrid, admin.categories.index.url()],
    ],
    Configuration: [
        ['Banners', Images, admin.banners.index.url()],
        [
            'Email Notifications',
            MailCheck,
            admin.emailNotifications.index.url(),
        ],
        ['Settings', Settings, admin.settings.index.url()],
    ],
} as const;
const links = Object.values(groups).flat();

export default function AdminLayout({ children }: PropsWithChildren) {
    const {
        url,
        props: { adminUser },
    } = usePage<{ adminUser: { name: string; avatar_url: string | null } }>();
    const path = url.split(/[?#]/)[0];
    const current =
        links.find(
            ([, , href]) => path === href || path.startsWith(href + '/'),
        )?.[0] ??
        (path === admin.messages.index.url() ? 'Messages' : 'Dashboard');
    const [collapsed, collapse] = useState(false);
    const [mobile, open] = useState(false);
    function sidebar(small: boolean) {
        return (
            <div className="flex h-full flex-col bg-sidebar p-2 text-sidebar-foreground">
                <Link
                    href={admin.dashboard()}
                    onClick={() => open(false)}
                    className="ka-nav mb-4 text-base font-medium"
                >
                    <img
                        className="size-5 rounded object-contain"
                        src="/img/icon.png"
                        alt="Kenkay"
                    />
                    {!small && 'Kenkay Dashboard'}
                </Link>
                <nav
                    aria-label="Admin"
                    className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto"
                >
                    {Object.entries(groups).map(([group, items]) => (
                        <div
                            key={group}
                            role="group"
                            aria-label={group}
                            className="grid shrink-0 gap-0.5 last:mt-auto"
                        >
                            {small ? (
                                <div className="mx-2 border-t" />
                            ) : (
                                <p className="px-3 pb-1 text-xs font-medium text-muted-foreground">
                                    {group}
                                </p>
                            )}
                            {items.map(([name, Icon, href]) => (
                                <Link
                                    key={name}
                                    className={
                                        small
                                            ? 'ka-nav justify-center px-0!'
                                            : 'ka-nav'
                                    }
                                    href={href}
                                    title={name}
                                    aria-label={name}
                                    aria-current={
                                        name === current ? 'page' : undefined
                                    }
                                    onClick={() => open(false)}
                                >
                                    <Icon />
                                    {!small && name}
                                </Link>
                            ))}
                        </div>
                    ))}
                </nav>
            </div>
        );
    }

    return (
        <DemoProvider>
            <Head title={current + ' | Kenkay'} />
            <div className="ka flex min-h-dvh" lang="en" data-admin-layout="">
                <aside
                    className={
                        'sticky top-0 hidden h-dvh shrink-0 border-r motion-safe:transition-[width] md:block ' +
                        (collapsed ? 'w-14' : 'w-64')
                    }
                >
                    {sidebar(collapsed)}
                </aside>
                <Sheet open={mobile} onOpenChange={open}>
                    <SheetContent
                        side="left"
                        aria-describedby={undefined}
                        className="ka w-72 p-0"
                    >
                        <SheetTitle className="sr-only">Navigation</SheetTitle>
                        {sidebar(false)}
                    </SheetContent>
                </Sheet>
                <main className="min-w-0 flex-1">
                    <header className="sticky top-0 z-40 flex h-14 items-center gap-3.5 border-b bg-(--ka-header) px-4 backdrop-blur-md">
                        <button
                            className="ka-icon"
                            aria-label="Toggle sidebar"
                            onClick={() =>
                                window.matchMedia('(min-width:768px)').matches
                                    ? collapse(!collapsed)
                                    : open(!mobile)
                            }
                        >
                            <PanelLeft />
                        </button>
                        <nav
                            aria-label="Breadcrumb"
                            className="hidden items-center gap-4 border-l pl-4 md:flex"
                        >
                            <Link
                                href={admin.dashboard()}
                                className="text-muted-foreground"
                            >
                                Home
                            </Link>
                            <span aria-hidden>›</span>
                            <span aria-current="page">{current}</span>
                        </nav>
                        <div className="ml-auto">
                            <Menu
                                className="ka-btn border-none bg-transparent shadow-none"
                                label="Account"
                                trigger={
                                    <>
                                        {adminUser.avatar_url ? (
                                            <img
                                                className="size-6 rounded-full object-cover"
                                                src={adminUser.avatar_url}
                                                alt=""
                                            />
                                        ) : (
                                            <span className="grid size-6 place-items-center rounded-full bg-muted">
                                                {adminUser.name.slice(0, 1)}
                                            </span>
                                        )}
                                        <span className="hidden max-w-32 truncate sm:inline">
                                            {adminUser.name}
                                        </span>
                                    </>
                                }
                            >
                                <Link href={admin.settings.index()}>
                                    My account
                                </Link>
                                <Link href={logout()} method="post" as="button">
                                    Log out
                                </Link>
                            </Menu>
                        </div>
                    </header>
                    <div className="flex min-w-0 flex-col gap-4 p-4">
                        {children}
                    </div>
                </main>
                <Toaster theme="light" />
            </div>
        </DemoProvider>
    );
}
