import { Link, router } from '@inertiajs/react';
import * as Dialog from '@radix-ui/react-dialog';
import {
    ChevronDown,
    Heart,
    Menu,
    Search,
    ShoppingBag,
    User,
    X,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import {
    cart,
    checkout,
    detail,
    home,
    list,
    login,
    myProfile,
    myWishlist,
} from '@/routes';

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
    wishlistCount: number;
    categories: ShopLink[];
    help: ShopLink[];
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
const bestSellersHref = list.url({ query: { sort: 'best_seller' } });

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

function NavigationDropdown({
    label,
    links,
}: {
    label: string;
    links: ShopLink[];
}) {
    return (
        <details
            name="shop-navigation"
            className="shop-nav-dropdown"
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    event.currentTarget.open = false;
                }
            }}
            onKeyDown={(event) => {
                if (event.key === 'Escape') {
                    event.currentTarget.open = false;
                    event.currentTarget.querySelector('summary')?.focus();
                }
            }}
        >
            <summary className="shop-nav-link">
                {label}
                <ChevronDown size={11} aria-hidden="true" />
            </summary>
            <div className="shop-nav-popover">
                {links.map(({ href, label: title }) => (
                    <Link
                        key={href}
                        href={href}
                        onClick={(event) =>
                            event.currentTarget
                                .closest('details')
                                ?.removeAttribute('open')
                        }
                    >
                        {title}
                    </Link>
                ))}
            </div>
        </details>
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
    wishlistCount,
    categories,
    help,
    isAuthenticated,
    currentUrl,
    contactPhone,
}: NavbarProps) {
    const [pathname, query] = currentUrl.split('?');
    const search =
        pathname === catalogHref
            ? (new URLSearchParams(query).get('search') ?? '')
            : '';
    const wishlistHref = isAuthenticated ? myWishlist.url() : login.url();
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
                                    Perlengkapan trail, enduro, dan outdoor
                                    AxeGear
                                    <b aria-hidden="true">✦</b>
                                    {contactPhone
                                        ? 'CS WhatsApp: ' + contactPhone
                                        : 'Belanja online AxeGear'}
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
                        aria-label="Beranda AxeGear"
                    >
                        <span className="shop-brand-mark" aria-hidden="true" />
                        <span>
                            <span className="shop-brand-name">AxeGear</span>
                            <span className="shop-brand-tagline">
                                Performance Gear
                            </span>
                        </span>
                    </Link>
                    <nav className="shop-nav" aria-label="Navigasi utama">
                        <Link className="shop-nav-link" href={home.url()}>
                            Home
                        </Link>
                        <Link
                            className="shop-nav-link"
                            href={catalogHref}
                            aria-current={
                                pathname === catalogHref ? 'page' : undefined
                            }
                        >
                            Shop Katalog
                        </Link>
                        {categories.length > 0 && (
                            <NavigationDropdown
                                label="Kategori"
                                links={categories}
                            />
                        )}
                        <Link
                            className="shop-nav-link shop-nav-accent"
                            href={featuredHref}
                        >
                            ★ Unggulan
                        </Link>
                        <NavigationDropdown label="Bantuan" links={help} />
                        <Link className="shop-nav-link" href={bestSellersHref}>
                            Best Sellers
                        </Link>
                    </nav>
                    <div className="shop-header-actions">
                        <ShopSearch key={search} initialValue={search} />
                        <Link
                            className="shop-icon-button"
                            href={accountHref}
                            aria-label={isAuthenticated ? 'Akun saya' : 'Masuk'}
                        >
                            <User size={20} aria-hidden="true" />
                        </Link>
                        <Link
                            className="shop-icon-button"
                            href={wishlistHref}
                            aria-label="Wishlist saya"
                        >
                            <Heart size={20} aria-hidden="true" />
                            {wishlistCount > 0 && (
                                <span className="shop-icon-count">
                                    {wishlistCount}
                                </span>
                            )}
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
                                        <Dialog.Title>AxeGear</Dialog.Title>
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
                                        {[
                                            { href: home.url(), label: 'Home' },
                                            {
                                                href: catalogHref,
                                                label: 'Shop Katalog',
                                            },
                                            {
                                                href: featuredHref,
                                                label: '★ Unggulan',
                                            },
                                            {
                                                href: bestSellersHref,
                                                label: 'Best Sellers',
                                            },
                                            {
                                                href: wishlistHref,
                                                label: '♡ Wishlist Saya',
                                            },
                                        ].map(({ href, label }) => (
                                            <Dialog.Close asChild key={label}>
                                                <Link href={href}>{label}</Link>
                                            </Dialog.Close>
                                        ))}
                                        {[
                                            {
                                                label: 'Kategori',
                                                links: categories,
                                            },
                                            { label: 'Bantuan', links: help },
                                        ].map(
                                            ({ label, links }) =>
                                                links.length > 0 && (
                                                    <div
                                                        className="shop-menu-categories"
                                                        key={label}
                                                    >
                                                        <h2>{label}</h2>
                                                        {links.map(
                                                            ({
                                                                href,
                                                                label: title,
                                                            }) => (
                                                                <Dialog.Close
                                                                    asChild
                                                                    key={href}
                                                                >
                                                                    <Link
                                                                        href={
                                                                            href
                                                                        }
                                                                    >
                                                                        {title}
                                                                    </Link>
                                                                </Dialog.Close>
                                                            ),
                                                        )}
                                                    </div>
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
