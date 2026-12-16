import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { toUrl } from '@/lib/utils';
import type { NavItem } from '@/types';

export type NavGroup = {
    title: string;
    items: NavItem[];
};

export function NavMain({
    items = [],
    groups,
}: {
    items?: NavItem[];
    groups?: NavGroup[];
}) {
    const { currentUrl } = useCurrentUrl();
    const { isMobile, setOpenMobile } = useSidebar();
    const navGroups = groups ?? [{ title: 'Platform', items }];
    const activeHref = navGroups
        .flatMap((group) => group.items.map((item) => toUrl(item.href)))
        .filter(
            (href) => currentUrl === href || currentUrl.startsWith(`${href}/`),
        )
        .sort((left, right) => right.length - left.length)[0];

    return (
        <>
            {navGroups.map((group) => (
                <SidebarGroup key={group.title} className="px-1 py-2">
                    <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {group.items.map((item) => {
                                const href = toUrl(item.href);
                                const active = href === activeHref;

                                return (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={active}
                                            tooltip={{ children: item.title }}
                                            className="min-h-9 border-l-2 border-transparent text-sidebar-foreground data-[active=true]:border-sidebar-primary data-[active=true]:font-semibold"
                                        >
                                            <Link
                                                href={item.href}
                                                aria-current={
                                                    active
                                                        ? href === currentUrl
                                                            ? 'page'
                                                            : 'location'
                                                        : undefined
                                                }
                                                aria-label={item.title}
                                                prefetch
                                                onSuccess={() => {
                                                    if (isMobile) {
                                                        setOpenMobile(false);
                                                    }
                                                }}
                                            >
                                                {item.icon && <item.icon />}
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            ))}
        </>
    );
}
