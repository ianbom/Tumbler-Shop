import { Link, router } from '@inertiajs/react';
import * as Dialog from '@radix-ui/react-dialog';
import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import { ChevronDown, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { cart, checkout, detail, home, list, login, myProfile } from '@/routes';

export type ShopLink = { href: string; label: string };

type CartPreview = {
    cartItems: {
        id: number;
        product_slug: string | null;
        title: string;
        color: string | null;
        size: string | null;
        image: string | null;
        quantity: number;
        subtotal: number;
    }[];
    summary: { subtotal: number };
};

type NavbarProps = {
    cartCount: number;
    categories: ShopLink[];
    isAuthenticated: boolean;
    currentUrl: string;
    contactPhone: string | null;
};

const rupiah = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

function formatPrice(amount: number) {
    return 'Rp ' + rupiah.format(amount);
}

const catalogHref = list.url();
const featuredHref = list.url({ query: { type: 'featured' } });
const navigation = [
    { href: home.url(), label: 'Home' },
    { href: catalogHref, label: 'Shop' },
    { href: null, label: 'Kategori' },
    { href: featuredHref, label: 'Unggulan' },
];

function ShopSearch({
    mobile,
    initialValue,
}: {
    mobile?: boolean;
    initialValue: string;
}) {
    const [search, setSearch] = useState(initialValue);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const term = search.trim();
        router.get(list.url({ query: term ? { search: term } : {} }));
    }

    return (
        <form
            role="search"
            aria-label="Pencarian toko"
            action={catalogHref}
            onSubmit={submit}
            className={
                mobile
                    ? 'shop-search shop-search-mobile'
                    : 'shop-search shop-search-desktop'
            }
        >
            <button
                type="submit"
                className="shop-search-icon"
                aria-label="Cari"
            >
                <Search size={16} aria-hidden="true" />
            </button>
            <input
                aria-label="Cari produk"
                name="search"
                type="search"
                placeholder="Cari produk..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
            />
            {mobile && (
                <button type="submit" className="shop-search-submit">
                    Cari
                </button>
            )}
        </form>
    );
}

function CartDrawer({
    count,
    isAuthenticated,
}: {
    count: number;
    isAuthenticated: boolean;
}) {
    const [preview, setPreview] = useState<CartPreview | null>(null);
    const [loading, setLoading] = useState(false);

    function loadCart() {
        if (!isAuthenticated || loading) {
            return;
        }

        setPreview(null);
        setLoading(true);
        router.reload({
            only: ['shopCart'],
            onSuccess: (page) =>
                setPreview(
                    (page.props.shopCart as CartPreview | undefined) ?? null,
                ),
            onFinish: () => setLoading(false),
        });
    }

    return (
        <Dialog.Root
            onOpenChange={(open) => {
                if (open) {
                    loadCart();
                }
            }}
        >
            <Dialog.Trigger
                className="shop-icon-button"
                aria-label="Keranjang belanja"
            >
                <ShoppingBag size={20} aria-hidden="true" />
                {count > 0 && <span className="shop-icon-count">{count}</span>}
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="shop-overlay" />
                <Dialog.Content
                    className="shop-surface shop-drawer shop-cart"
                    aria-describedby={undefined}
                >
                    <div className="shop-cart-head">
                        <Dialog.Title>
                            <ShoppingBag size={19} aria-hidden="true" />{' '}
                            Keranjang Belanja
                        </Dialog.Title>
                        <Dialog.Close
                            className="shop-icon-button"
                            aria-label="Tutup keranjang"
                        >
                            <X size={18} />
                        </Dialog.Close>
                    </div>
                    <div className="shop-cart-body">
                        {loading ? (
                            <p className="shop-cart-empty" role="status">
                                Memuat keranjang…
                            </p>
                        ) : isAuthenticated && !preview ? (
                            <div className="shop-cart-empty" role="status">
                                <p>Keranjang gagal dimuat.</p>
                                <button
                                    className="shop-cart-start"
                                    type="button"
                                    onClick={loadCart}
                                >
                                    Coba lagi
                                </button>
                            </div>
                        ) : !preview?.cartItems.length ? (
                            <div className="shop-cart-empty">
                                <ShoppingBag size={44} aria-hidden="true" />
                                <p>Keranjang belanja Anda kosong</p>
                                <Dialog.Close asChild>
                                    <Link
                                        className="shop-cart-start"
                                        href={catalogHref}
                                    >
                                        Mulai Belanja
                                    </Link>
                                </Dialog.Close>
                            </div>
                        ) : (
                            <ul className="shop-cart-items">
                                {preview.cartItems.map((item) => (
                                    <li key={item.id}>
                                        {item.image ? (
                                            <img src={item.image} alt="" />
                                        ) : (
                                            <ShoppingBag
                                                size={30}
                                                aria-hidden="true"
                                            />
                                        )}
                                        <div>
                                            {item.product_slug ? (
                                                <Dialog.Close asChild>
                                                    <Link
                                                        href={detail.url({
                                                            query: {
                                                                product:
                                                                    item.product_slug,
                                                            },
                                                        })}
                                                    >
                                                        {item.title}
                                                    </Link>
                                                </Dialog.Close>
                                            ) : (
                                                item.title
                                            )}
                                            <p>
                                                {[item.color, item.size]
                                                    .filter(Boolean)
                                                    .join(' / ')}
                                            </p>
                                            <p>
                                                {item.quantity} ×{' '}
                                                {formatPrice(
                                                    item.subtotal /
                                                        item.quantity,
                                                )}
                                            </p>
                                        </div>
                                        <strong>
                                            {formatPrice(item.subtotal)}
                                        </strong>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div className="shop-cart-foot">
                        <p>
                            <span>Subtotal</span>
                            <strong>
                                {formatPrice(preview?.summary.subtotal ?? 0)}
                            </strong>
                        </p>
                        <div>
                            <Dialog.Close asChild>
                                <Link
                                    className="shop-button"
                                    href={
                                        isAuthenticated
                                            ? cart.url()
                                            : login.url()
                                    }
                                >
                                    Lihat Keranjang
                                </Link>
                            </Dialog.Close>
                            <Dialog.Close asChild>
                                <Link
                                    className="shop-button shop-button-primary"
                                    href={
                                        isAuthenticated
                                            ? checkout.url()
                                            : login.url()
                                    }
                                >
                                    Checkout
                                </Link>
                            </Dialog.Close>
                        </div>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

export default function Navbar({
    cartCount,
    categories,
    isAuthenticated,
    currentUrl,
    contactPhone,
}: NavbarProps) {
    const [pathname, query] = currentUrl.split('?');
    const params = new URLSearchParams(query);
    const search = pathname === catalogHref ? (params.get('search') ?? '') : '';
    const currentHref =
        pathname === catalogHref && params.get('type') === 'featured'
            ? featuredHref
            : pathname;
    const accountHref = isAuthenticated ? myProfile.url() : login.url();

    return (
        <>
            <div className="shop-topbar">
                <div className="shop-marquee">
                    {[0, 1].map((copy) => (
                        <div
                            className="shop-marquee-group"
                            key={copy}
                            aria-hidden={copy > 0}
                        >
                            {[0, 1, 2, 3].map((index) => (
                                <span key={index} aria-hidden={index > 0}>
                                    Botol minum untuk sehari-hari
                                    <b aria-hidden="true">✦</b>
                                    {contactPhone
                                        ? 'CS WhatsApp: ' + contactPhone
                                        : 'Belanja online Tumbler'}
                                    <b aria-hidden="true">✦</b>
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
            <header className="shop-header">
                <div className="shop-container shop-header-inner">
                    <Link
                        className="shop-brand"
                        href={home.url()}
                        aria-label="Beranda Tumbler"
                    >
                        <img
                            className="shop-brand-mark"
                            src="/img/tumbler/mark.png"
                            alt=""
                        />
                        <span>
                            <span className="shop-brand-name">Tumbler</span>
                            <span className="shop-brand-tagline">
                                Botol minum
                            </span>
                        </span>
                    </Link>
                    <NavigationMenu.Root
                        className="shop-nav"
                        aria-label="Navigasi utama"
                    >
                        <NavigationMenu.List className="shop-nav-list">
                            {navigation.map(({ href, label }) =>
                                href ? (
                                    <NavigationMenu.Item key={label}>
                                        <NavigationMenu.Link
                                            asChild
                                            active={href === currentHref}
                                        >
                                            <Link
                                                className={
                                                    href === featuredHref
                                                        ? 'shop-nav-link shop-nav-accent'
                                                        : 'shop-nav-link'
                                                }
                                                href={href}
                                            >
                                                {label}
                                            </Link>
                                        </NavigationMenu.Link>
                                    </NavigationMenu.Item>
                                ) : (
                                    categories.length > 0 && (
                                        <NavigationMenu.Item
                                            key={label}
                                            className="shop-nav-category"
                                        >
                                            <NavigationMenu.Trigger className="shop-nav-link">
                                                {label}
                                                <ChevronDown
                                                    size={14}
                                                    aria-hidden="true"
                                                />
                                            </NavigationMenu.Trigger>
                                            <NavigationMenu.Content className="shop-nav-popover">
                                                <ul className="shop-category-links">
                                                    {categories.map(
                                                        (category) => (
                                                            <li
                                                                key={
                                                                    category.href
                                                                }
                                                            >
                                                                <NavigationMenu.Link
                                                                    asChild
                                                                >
                                                                    <Link
                                                                        href={
                                                                            category.href
                                                                        }
                                                                    >
                                                                        {
                                                                            category.label
                                                                        }
                                                                    </Link>
                                                                </NavigationMenu.Link>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            </NavigationMenu.Content>
                                        </NavigationMenu.Item>
                                    )
                                ),
                            )}
                        </NavigationMenu.List>
                    </NavigationMenu.Root>
                    <div className="shop-header-actions">
                        <ShopSearch key={search} initialValue={search} />
                        <Link
                            className="shop-icon-button"
                            href={accountHref}
                            aria-label={isAuthenticated ? 'Akun saya' : 'Masuk'}
                        >
                            <User size={20} aria-hidden="true" />
                        </Link>
                        <CartDrawer
                            count={cartCount}
                            isAuthenticated={isAuthenticated}
                        />
                        <Dialog.Root>
                            <Dialog.Trigger
                                className="shop-icon-button shop-menu-trigger"
                                aria-label="Menu"
                            >
                                <Menu size={20} aria-hidden="true" />
                            </Dialog.Trigger>
                            <Dialog.Portal>
                                <Dialog.Overlay className="shop-overlay" />
                                <Dialog.Content
                                    className="shop-surface shop-drawer shop-menu"
                                    aria-describedby={undefined}
                                >
                                    <div className="shop-menu-head">
                                        <Dialog.Title>Tumbler</Dialog.Title>
                                        <Dialog.Close
                                            className="shop-icon-button"
                                            aria-label="Tutup menu"
                                        >
                                            <X size={20} />
                                        </Dialog.Close>
                                    </div>
                                    <nav
                                        aria-label="Navigasi mobile"
                                        className="shop-menu-nav"
                                    >
                                        {navigation.map(({ href, label }) =>
                                            href ? (
                                                <Dialog.Close
                                                    asChild
                                                    key={label}
                                                >
                                                    <Link
                                                        href={href}
                                                        aria-current={
                                                            href === currentHref
                                                                ? 'page'
                                                                : undefined
                                                        }
                                                    >
                                                        {label}
                                                    </Link>
                                                </Dialog.Close>
                                            ) : (
                                                categories.length > 0 && (
                                                    <details key={label}>
                                                        <summary>
                                                            {label}
                                                            <ChevronDown
                                                                size={14}
                                                                aria-hidden="true"
                                                            />
                                                        </summary>
                                                        <ul className="shop-category-links">
                                                            {categories.map(
                                                                (category) => (
                                                                    <li
                                                                        key={
                                                                            category.href
                                                                        }
                                                                    >
                                                                        <Dialog.Close
                                                                            asChild
                                                                        >
                                                                            <Link
                                                                                href={
                                                                                    category.href
                                                                                }
                                                                            >
                                                                                {
                                                                                    category.label
                                                                                }
                                                                            </Link>
                                                                        </Dialog.Close>
                                                                    </li>
                                                                ),
                                                            )}
                                                        </ul>
                                                    </details>
                                                )
                                            ),
                                        )}
                                    </nav>
                                </Dialog.Content>
                            </Dialog.Portal>
                        </Dialog.Root>
                    </div>
                </div>
                <div className="shop-container">
                    <ShopSearch key={search} mobile initialValue={search} />
                </div>
            </header>
        </>
    );
}
