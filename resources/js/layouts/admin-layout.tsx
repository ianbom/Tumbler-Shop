import { Head, Link, usePage } from '@inertiajs/react';
import {
    Bell,
    ChartNoAxesColumn,
    ChevronDown,
    CircleHelp,
    Headset,
    LayoutDashboard,
    Mail,
    MessageSquareText,
    Package,
    PanelLeft,
    Plus,
    ShoppingBag,
    ShoppingCart,
    SlidersHorizontal,
    SquarePlus,
    Store,
    Wallet,
    Users,
    Settings,
} from 'lucide-react';
import { useState } from 'react';
import type { PropsWithChildren } from 'react';
import { Toaster } from 'sonner';
import { DemoProvider } from '@/components/admin/demo';
import { Avatar, Menu } from '@/components/admin/shared';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { logout } from '@/routes';
import admin from '@/routes/admin';
import { edit } from '@/routes/profile';

const links = [
    ['Dashboard', LayoutDashboard, admin.dashboard.url()],
    ['Products', Package, admin.products.index.url()],
    ['Orders', ShoppingCart, admin.orders.index.url()],
    ['Filters', SlidersHorizontal, admin.filters.index.url()],
    ['Customers', Users, admin.customers.index.url()],
    ['Analytics', ChartNoAxesColumn, admin.analytics.index.url()],
    ['Messages', MessageSquareText, admin.messages.index.url()],
    ['Add Apps', SquarePlus, admin.dashboard.url()],
    ['Online Store', Store, admin.dashboard.url()],
    ['Point of Sale', Wallet, admin.dashboard.url()],
    ['Shop', ShoppingBag, admin.dashboard.url()],
    ['Settings', Settings, admin.settings.index.url()],
    ['Help Center', CircleHelp, admin.dashboard.url()],
    ['Support', Headset, admin.dashboard.url()],
] as const;
export default function AdminLayout({ children }: PropsWithChildren) {
    const { url } = usePage();
    const path = url.split('?')[0];
    const current =
        links.find(
            ([, , href]) => path === href || path.startsWith(href + '/'),
        )?.[0] ?? 'Dashboard';
    const [collapsed, collapse] = useState(false);
    const [mobile, open] = useState(false);
    const [channels, setChannels] = useState([
        'Online Store',
        'Point of Sale',
        'Shop',
    ]);
    const [channel, choose] = useState('Online Store');
    const [unread, setUnread] = useState(true);
    function sidebar(small: boolean) {
        return (
            <div className="flex h-full flex-col bg-[#fffbfc] p-2">
                <Link
                    href={admin.dashboard()}
                    onClick={() => open(false)}
                    className="ka-nav mb-4 text-base"
                >
                    <img
                        className="size-5 rounded object-contain"
                        src="/img/icon.jpg"
                        alt="Kenkay"
                    />
                    {!small && 'Kenkay'}
                </Link>
                <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-auto">
                    {links.map(([name, Icon, href], i) => (
                        <div
                            key={name}
                            className={i === 11 ? 'mt-auto pt-5' : ''}
                        >
                            {i === 6 && !small && (
                                <p className="px-3 py-2 text-xs text-muted-foreground">
                                    Apps
                                </p>
                            )}
                            {i === 8 && (
                                <div className="ka-between py-1 pl-3 text-xs text-muted-foreground">
                                    {!small && 'Sales Channels'}
                                    <Menu
                                        label="Add sales channel"
                                        trigger={<Plus />}
                                    >
                                        {links.slice(8, 11).map(([n]) => (
                                            <button
                                                key={n}
                                                onClick={() =>
                                                    setChannels((prev) =>
                                                        prev.includes(n)
                                                            ? prev.filter(
                                                                  (x) =>
                                                                      x !== n,
                                                              )
                                                            : [...prev, n],
                                                    )
                                                }
                                            >
                                                {channels.includes(n)
                                                    ? 'Hide'
                                                    : 'Add'}{' '}
                                                {n}
                                            </button>
                                        ))}
                                    </Menu>
                                </div>
                            )}
                            {(!(i >= 8 && i <= 10) ||
                                channels.includes(name)) && (
                                <Link
                                    className="ka-nav"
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
                            )}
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
                    <header className="sticky top-0 z-40 flex h-14 items-center gap-3.5 border-b bg-white/85 px-4 backdrop-blur-md">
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
                        <div className="h-4 border-l" />
                        <div className="hidden items-center gap-4 md:flex">
                            <Menu
                                className="ka-btn border-none bg-transparent shadow-none"
                                trigger={
                                    <>
                                        <Store />
                                        {channel}
                                        <ChevronDown />
                                    </>
                                }
                                label="Sales channel"
                            >
                                {channels.map((n) => (
                                    <button key={n} onClick={() => choose(n)}>
                                        {n}
                                    </button>
                                ))}
                                <Link href={admin.settings.index()}>
                                    Settings
                                </Link>
                            </Menu>
                            <div className="h-4 border-l" />
                            <div className="hidden items-center gap-4 lg:flex">
                                <Link
                                    href={admin.dashboard()}
                                    className="text-muted-foreground"
                                >
                                    Home
                                </Link>
                                <span aria-hidden>›</span>
                                {current}
                            </div>
                        </div>
                        <div className="ml-auto flex items-center gap-1">
                            <Link
                                href={admin.messages.index()}
                                aria-label="Messages"
                                className="ka-icon relative"
                            >
                                <Mail />
                                <i className="absolute top-1 right-1 size-1.5 rounded-full bg-primary" />
                            </Link>
                            <Menu
                                trigger={
                                    <>
                                        <Bell />
                                        {unread && (
                                            <i className="absolute top-1 right-1 size-1.5 rounded-full bg-primary" />
                                        )}
                                    </>
                                }
                                className="ka-icon relative"
                                label="Notifications"
                            >
                                <Link
                                    href={admin.orders.index()}
                                    onClick={() => setUnread(false)}
                                >
                                    New order received
                                </Link>
                                <button onClick={() => setUnread(false)}>
                                    {unread
                                        ? 'Mark all as read'
                                        : 'All caught up'}
                                </button>
                            </Menu>
                            <Menu
                                className="ka-btn ml-2 border-none bg-transparent shadow-none"
                                label="Account"
                                trigger={
                                    <>
                                        <Avatar size={24} />
                                        <span className="hidden sm:inline">
                                            John Doe
                                        </span>
                                    </>
                                }
                            >
                                <Link href={admin.settings.index()}>
                                    Settings
                                </Link>
                                <Link href={edit()}>My account</Link>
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
