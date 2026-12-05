import { Link, router } from '@inertiajs/react';
import { Bell, Check, Heart, Package, Star, Tag, Truck } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
    markAllAsRead as markAllAsReadRoute,
    markAsRead as markAsReadRoute,
} from '@/actions/App/Http/Controllers/Customer/NotificationController';
import ProfileLayout from '@/layouts/profile-layout';
import { home, list, myProfile } from '@/routes';

type NotificationItem = {
    id: number;
    type: string;
    title: string;
    message: string;
    time: string;
    is_read: boolean;
};
type Props = {
    notifications: {
        data: NotificationItem[];
        meta: {
            current_page: number;
            last_page: number;
            per_page: number;
            total: number;
        };
    };
};
const notificationTypeConfig: Record<
    string,
    { icon: React.ComponentType<any>; color: string }
> = {
    order: { icon: Package, color: 'bg-emerald-100 text-emerald-600' },
    payment: { icon: Check, color: 'bg-emerald-100 text-emerald-600' },
    promo: { icon: Tag, color: 'bg-surface-soft text-primary' },
    shipping: { icon: Truck, color: 'bg-blue-100 text-blue-600' },
    system: { icon: Star, color: 'bg-surface-soft text-primary' },
    wishlist: { icon: Heart, color: 'bg-primary-soft text-primary' },
};
export default function ListNotification({ notifications }: Props) {
    const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
    const items = useMemo(
        () =>
            notifications.data.map((notification) => ({
                ...notification,
                isRead: notification.is_read,
                ...(notificationTypeConfig[notification.type] ?? {
                    icon: Bell,
                    color: 'bg-surface-soft text-primary',
                }),
            })),
        [notifications.data],
    );
    const unreadCount = items.filter((n) => !n.isRead).length;
    const filteredNotifications = items.filter((n) => {
        if (activeTab === 'unread') {
            return !n.isRead;
        }

        return true;
    });
    const markAllAsRead = () => {
        router.post(
            markAllAsReadRoute.url(),
            {},
            { preserveScroll: true, preserveState: true },
        );
    };
    const markAsRead = (id: number) => {
        const target = items.find((notification) => notification.id === id);

        if (!target || target.isRead) {
            return;
        }

        router.post(
            markAsReadRoute.url(id),
            {},
            { preserveScroll: true, preserveState: true },
        );
    };

    return (
        <ProfileLayout
            title="Notifikasi"
            pageTitle="Notifikasi"
            subtitle="Lihat pembaruan pesanan dan penawaran toko."
            activePath="notifications"
            breadcrumbs={[
                { label: 'Beranda', href: home.url() },
                { label: 'Akun Saya', href: myProfile.url() },
                { label: 'Notifikasi' },
            ]}
        >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div
                    role="group"
                    aria-label="Filter notifikasi"
                    className="flex flex-wrap gap-2"
                >
                    {(['all', 'unread'] as const).map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            aria-pressed={activeTab === tab}
                            onClick={() => setActiveTab(tab)}
                            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm ${activeTab === tab ? 'border-primary bg-surface-soft text-primary' : 'border-input text-ink hover:text-primary'}`}
                        >
                            {tab === 'all' ? 'Semua' : 'Belum dibaca'}
                            {tab === 'unread' && unreadCount > 0 && (
                                <span>({unreadCount})</span>
                            )}
                        </button>
                    ))}
                </div>

                {unreadCount > 0 && (
                    <button
                        type="button"
                        onClick={markAllAsRead}
                        className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-primary"
                    >
                        <Check size={16} aria-hidden="true" />
                        Tandai semua dibaca
                    </button>
                )}
            </div>

            {filteredNotifications.length === 0 ? (
                <section className="rounded-xl border border-hairline bg-surface-soft px-5 py-14 text-center">
                    <Bell
                        size={30}
                        className="mx-auto text-primary"
                        aria-hidden="true"
                    />
                    <h2 className="shop-page-title mt-3 text-2xl text-ink">
                        {activeTab === 'unread'
                            ? 'Semua notifikasi sudah dibaca'
                            : 'Belum ada notifikasi'}
                    </h2>
                    <Link
                        href={list.url()}
                        className="shop-button shop-button-primary mt-5"
                    >
                        Lihat katalog
                    </Link>
                </section>
            ) : (
                <ul className="divide-y divide-hairline rounded-xl border border-hairline bg-white">
                    {filteredNotifications.map(
                        ({ icon: Icon, ...notification }) => (
                            <li key={notification.id}>
                                <button
                                    type="button"
                                    onClick={() => markAsRead(notification.id)}
                                    className="flex w-full items-start gap-3 rounded-none p-4 text-left hover:bg-surface-soft sm:p-5"
                                >
                                    <span
                                        className={`grid size-10 shrink-0 place-items-center rounded-full ${notification.color}`}
                                    >
                                        <Icon size={19} aria-hidden="true" />
                                    </span>
                                    <span className="min-w-0 space-y-1">
                                        <span className="block font-semibold break-words text-ink">
                                            {notification.title}
                                        </span>
                                        <span className="block text-sm break-words text-muted-foreground">
                                            {notification.message}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {notification.time}
                                        </span>
                                        {!notification.isRead && (
                                            <span className="block text-xs font-semibold text-primary">
                                                Belum dibaca
                                            </span>
                                        )}
                                    </span>
                                </button>
                            </li>
                        ),
                    )}
                </ul>
            )}
        </ProfileLayout>
    );
}
