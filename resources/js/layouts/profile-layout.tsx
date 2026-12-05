import { Head, Link, usePage } from '@inertiajs/react';
import {
    Bell,
    Check,
    Heart,
    LogOut,
    MapPin,
    Package,
    User,
} from 'lucide-react';
import type { ReactNode } from 'react';
import ShopLayout from '@/layouts/shop-layout';
import {
    logout,
    manageAddress,
    myOrder,
    myProfile,
    myWishlist,
    notifications,
} from '@/routes';

const accountNavigation = [
    { id: 'my-profile', route: myProfile, label: 'Profil', icon: User },
    { id: 'list-order', route: myOrder, label: 'Pesanan', icon: Package },
    { id: 'address', route: manageAddress, label: 'Alamat', icon: MapPin },
    { id: 'wishlist', route: myWishlist, label: 'Wishlist', icon: Heart },
    {
        id: 'notifications',
        route: notifications,
        label: 'Notifikasi',
        icon: Bell,
    },
];

interface ProfileLayoutProps {
    children: ReactNode;
    title: ReactNode;
    pageTitle: string;
    subtitle: string;
    activePath: string;
    breadcrumbs: Array<{ label: string; href?: string }>;
}

export default function ProfileLayout({
    children,
    title,
    pageTitle,
    subtitle,
    activePath,
    breadcrumbs,
}: ProfileLayoutProps) {
    const pathname = usePage().url.split(/[?#]/, 1)[0];

    return (
        <ShopLayout>
            <Head title={pageTitle} />

            <header className="border-b border-hairline bg-surface-soft">
                <div className="shop-container py-6 md:py-9">
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-3 text-sm text-muted-foreground"
                    >
                        <ol className="flex flex-wrap items-center gap-2">
                            {breadcrumbs.map((breadcrumb, index) => (
                                <li
                                    key={breadcrumb.label}
                                    className="flex items-center gap-2"
                                >
                                    {index > 0 && (
                                        <span aria-hidden="true">/</span>
                                    )}
                                    {breadcrumb.href ? (
                                        <Link
                                            href={breadcrumb.href}
                                            className="hover:text-primary hover:underline"
                                        >
                                            {breadcrumb.label}
                                        </Link>
                                    ) : (
                                        <span
                                            aria-current="page"
                                            className="font-semibold text-ink"
                                        >
                                            {breadcrumb.label}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </nav>
                    <h1 className="shop-page-title text-4xl leading-tight break-words text-ink md:text-5xl">
                        {title}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {subtitle}
                    </p>
                </div>
            </header>

            <div className="shop-container grid gap-6 py-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8 lg:py-10">
                <aside className="self-start lg:rounded-xl lg:border lg:border-hairline lg:p-4">
                    <nav
                        aria-label="Akun saya"
                        className="flex flex-wrap gap-2 lg:flex-col"
                    >
                        {accountNavigation.map(
                            ({ id, route, label, icon: Icon }) => {
                                const active = id === activePath;
                                const href = route.url();

                                return (
                                    <Link
                                        key={id}
                                        href={href}
                                        aria-current={
                                            active
                                                ? pathname === href
                                                    ? 'page'
                                                    : 'location'
                                                : undefined
                                        }
                                        className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-medium lg:rounded-md ${active ? 'border-primary bg-surface-soft text-primary' : 'border-input bg-white text-ink hover:border-primary hover:bg-surface-soft hover:text-primary lg:border-transparent'}`}
                                    >
                                        <Icon size={17} aria-hidden="true" />
                                        {label}
                                        {active && (
                                            <Check
                                                size={15}
                                                aria-hidden="true"
                                                className="lg:ml-auto"
                                            />
                                        )}
                                    </Link>
                                );
                            },
                        )}
                    </nav>
                    <Link
                        href={logout()}
                        as="button"
                        className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-medium text-primary hover:bg-surface-soft lg:mt-4 lg:w-full"
                    >
                        <LogOut size={17} aria-hidden="true" />
                        Keluar
                    </Link>
                </aside>

                <div className="min-w-0">{children}</div>
            </div>
        </ShopLayout>
    );
}
