import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profile',
        href: edit(),
        icon: null,
    },
    {
        title: 'Security',
        href: editSecurity(),
        icon: null,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { currentUrl, isCurrentUrl } = useCurrentUrl();
    const isAdmin = currentUrl.startsWith('/admin/');

    return (
        <div className={cn('px-4 py-6', isAdmin && 'sm:px-6 lg:px-8')}>
            <Heading
                title={isAdmin ? 'Pengaturan akun' : 'Settings'}
                description={
                    isAdmin
                        ? 'Kelola profil dan keamanan akun admin.'
                        : 'Manage your profile and account settings'
                }
            />

            <div className="flex flex-col lg:flex-row lg:space-x-12">
                <aside className="w-full max-w-xl lg:w-48">
                    <nav
                        className="flex flex-col space-y-1 space-x-0"
                        aria-label="Settings"
                    >
                        {sidebarNavItems.map((item, index) => (
                            <Button
                                key={`${toUrl(item.href)}-${index}`}
                                size="sm"
                                variant="ghost"
                                asChild
                                className={cn('w-full justify-start', {
                                    'bg-muted text-primary': isCurrentUrl(
                                        item.href,
                                    ),
                                })}
                            >
                                <Link
                                    href={item.href}
                                    aria-current={
                                        isCurrentUrl(item.href)
                                            ? 'page'
                                            : undefined
                                    }
                                >
                                    {item.icon && (
                                        <item.icon className="h-4 w-4" />
                                    )}
                                    {item.title}
                                </Link>
                            </Button>
                        ))}
                    </nav>
                </aside>

                <Separator className="my-6 lg:hidden" />

                <div className="flex-1 md:max-w-2xl">
                    <section
                        className={cn(
                            'max-w-xl space-y-12',
                            isAdmin &&
                                'rounded-xl border border-hairline bg-white p-4 sm:p-6',
                        )}
                    >
                        {children}
                    </section>
                </div>
            </div>
        </div>
    );
}
