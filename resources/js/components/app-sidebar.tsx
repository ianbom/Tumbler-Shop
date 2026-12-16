import { Link } from '@inertiajs/react';
import {
    BarChart3,
    Bell,
    Boxes,
    CircleDollarSign,
    ClipboardList,
    FileText,
    Heart,
    Home,
    Image,
    Images,
    Newspaper,
    Layers3,
    LayoutGrid,
    Mail,
    Package,
    ReceiptText,
    Settings,
    ShoppingBag,
    ShieldCheck,
    Tags,
    Truck,
    UserCog,
    Users,
    WalletCards,
    Zap,
} from 'lucide-react';
import { index as emailNotificationsIndex } from '@/actions/App/Http/Controllers/Admin/EmailNotificationController';
import AppLogo from '@/components/app-logo';
import type { NavGroup } from '@/components/nav-main';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as adminAdminUsers } from '@/routes/admin/admin-users';
import { index as adminAuditLogs } from '@/routes/admin/audit-logs';
import { index as adminBanners } from '@/routes/admin/banners';
import { index as adminBiteshipWebhookLogs } from '@/routes/admin/biteship-webhook-logs';
import { index as adminBlogs } from '@/routes/admin/blogs';
import { index as adminCategories } from '@/routes/admin/categories';
import { index as adminCollections } from '@/routes/admin/collections';
import { index as adminCustomerAddresses } from '@/routes/admin/customer-addresses';
import { index as adminCustomers } from '@/routes/admin/customers';
import { index as adminFlashSales } from '@/routes/admin/flash-sales';
import { index as adminGallery } from '@/routes/admin/gallery';
import { edit as adminNewProduct } from '@/routes/admin/new-product';
import { index as adminNotifications } from '@/routes/admin/notifications';
import { index as adminOrders } from '@/routes/admin/orders';
import { index as adminPaymentLogs } from '@/routes/admin/payment-logs';
import { index as adminPayments } from '@/routes/admin/payments';
import { index as adminProductVariants } from '@/routes/admin/product-variants';
import { index as adminProducts } from '@/routes/admin/products';
import { index as adminReports } from '@/routes/admin/reports';
import { index as adminSettings } from '@/routes/admin/settings';
import { index as adminShipments } from '@/routes/admin/shipments';
import { index as adminStock } from '@/routes/admin/stock';
import { logs as adminStockLogs } from '@/routes/admin/stock';
import { index as adminVouchers } from '@/routes/admin/vouchers';
import { index as adminWishlists } from '@/routes/admin/wishlists';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dasbor',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

const adminNavGroups: NavGroup[] = [
    {
        title: 'Ringkasan',
        items: [
            {
                title: 'Dasbor',
                href: adminDashboard(),
                icon: LayoutGrid,
            },
        ],
    },
    {
        title: 'Katalog',
        items: [
            {
                title: 'Produk',
                href: adminProducts(),
                icon: Package,
            },
            {
                title: 'Varian',
                href: adminProductVariants(),
                icon: Boxes,
            },
            {
                title: 'Kategori',
                href: adminCategories(),
                icon: Tags,
            },
            {
                title: 'Koleksi',
                href: adminCollections(),
                icon: Layers3,
            },
            {
                title: 'Stok',
                href: adminStock(),
                icon: BarChart3,
            },
            {
                title: 'Log Stok',
                href: adminStockLogs(),
                icon: ReceiptText,
            },
        ],
    },
    {
        title: 'Penjualan',
        items: [
            {
                title: 'Pesanan',
                href: adminOrders(),
                icon: ShoppingBag,
            },
            {
                title: 'Pembayaran',
                href: adminPayments(),
                icon: WalletCards,
            },
            {
                title: 'Log Pembayaran',
                href: adminPaymentLogs(),
                icon: FileText,
            },
            {
                title: 'Pengiriman',
                href: adminShipments(),
                icon: Truck,
            },
            {
                title: 'Log Biteship',
                href: adminBiteshipWebhookLogs(),
                icon: ClipboardList,
            },
        ],
    },
    {
        title: 'Pelanggan',
        items: [
            {
                title: 'Pelanggan',
                href: adminCustomers(),
                icon: Users,
            },
            {
                title: 'Alamat',
                href: adminCustomerAddresses(),
                icon: Home,
            },
            {
                title: 'Notifikasi',
                href: adminNotifications(),
                icon: Bell,
            },
            {
                title: 'Insight Wishlist',
                href: adminWishlists(),
                icon: Heart,
            },
        ],
    },
    {
        title: 'Pemasaran & Konten',
        items: [
            {
                title: 'Voucher',
                href: adminVouchers(),
                icon: CircleDollarSign,
            },
            {
                title: 'Flash Sale',
                href: adminFlashSales(),
                icon: Zap,
            },
            {
                title: 'Banner',
                href: adminBanners(),
                icon: Image,
            },
            {
                title: 'Blog',
                href: adminBlogs(),
                icon: Newspaper,
            },
            {
                title: 'Galeri',
                href: adminGallery(),
                icon: Images,
            },
            {
                title: 'Produk Baru',
                href: adminNewProduct(),
                icon: Package,
            },
        ],
    },
    {
        title: 'Sistem',
        items: [
            {
                title: 'Laporan Penjualan',
                href: adminReports('sales'),
                icon: BarChart3,
            },
            {
                title: 'Laporan Produk',
                href: adminReports('products'),
                icon: ClipboardList,
            },
            {
                title: 'Laporan Pelanggan',
                href: adminReports('customers'),
                icon: Users,
            },
            {
                title: 'Laporan Pengiriman',
                href: adminReports('shipments'),
                icon: Truck,
            },
            {
                title: 'Laporan Voucher',
                href: adminReports('vouchers'),
                icon: CircleDollarSign,
            },
            {
                title: 'Log Audit',
                href: adminAuditLogs(),
                icon: ShieldCheck,
            },
            {
                title: 'Pengaturan',
                href: adminSettings(),
                icon: Settings,
            },
            {
                title: 'Email Notifikasi Pembelian',
                href: emailNotificationsIndex(),
                icon: Mail,
            },
            {
                title: 'Pengguna Admin',
                href: adminAdminUsers(),
                icon: UserCog,
            },
        ],
    },
];

export function AppSidebar({ isAdmin = false }: { isAdmin?: boolean }) {
    const homeHref = isAdmin ? adminDashboard() : dashboard();

    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="border-r border-sidebar-border"
        >
            <SidebarHeader className="h-16 border-b border-sidebar-border px-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="h-10 px-2 text-sidebar-foreground"
                        >
                            <Link
                                href={homeHref}
                                aria-label="Dasbor Tumbler"
                                prefetch
                            >
                                <AppLogo className="size-7 shrink-0" />
                                <span className="text-sm font-semibold group-data-[collapsible=icon]:hidden">
                                    Tumbler
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-1 px-2 py-3">
                {isAdmin ? (
                    <NavMain groups={adminNavGroups} />
                ) : (
                    <NavMain items={mainNavItems} />
                )}
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border p-3">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
