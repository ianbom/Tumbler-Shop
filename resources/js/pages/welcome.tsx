import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    ChevronLeft,
    ChevronRight,
    Grid2X2,
    MessageCircle,
    Mountain,
    Package,
    Pause,
    Play,
    Truck,
    Zap,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import ShopProductCard from '@/components/ShopProductCard';
import type { ProductCard } from '@/components/ShopProductCard';
import ShopLayout from '@/layouts/shop-layout';
import { flashSaleCountdown } from '@/lib/flash-sale';
import { normalizeWhatsappPhone } from '@/lib/utils';
import { about, contact, home, list, login, myOrder } from '@/routes';
import { shipping } from '@/routes/policy';

type Banner = {
    id: number;
    title: string;
    subtitle: string | null;
    image_desktop_url: string | null;
    image_mobile_url: string | null;
    button_text: string | null;
    button_url: string | null;
};

type Category = {
    id: number;
    name: string;
    slug: string;
    image_url: string | null;
    products_count: number;
};

type HomeSort = {
    sort: 'latest' | 'best_seller' | 'price';
    order: 'asc' | 'desc';
};

type Props = {
    heroBanners: (Banner | null)[];
    heroFilters: HeroFilters;
    flashSaleProducts: ProductCard[];
    mostLoved: (Omit<ProductCard, 'title'> & { name: string })[];
    homeCategories: Category[];
    homePromoCount: number;
    homeProducts: ProductCard[];
    homeSort: HomeSort;
};

type HeroFilters = {
    sizes: string[];
    colors: { name: string; hex: string }[];
};

const defaultBanner: Banner = {
    id: 0,
    title: 'Temukan tumbler untuk rutinitasmu',
    subtitle: 'Jelajahi model, warna, dan kapasitas dalam katalog demo.',
    image_desktop_url: '/img/tumbler/hero.webp',
    image_mobile_url: '/img/tumbler/site/hero-mobile.webp',
    button_text: null,
    button_url: null,
};

const extraHeroPhotos = [
    {
        url: '/img/tumbler/site/collection-daily.webp',
        alt: 'Botol minum untuk sehari-hari',
    },
    {
        url: '/img/tumbler/site/collection-travel.webp',
        alt: 'Termos untuk perjalanan',
    },
];

const sorts = [
    { label: 'Terbaru', sort: 'latest', order: 'desc' },
    { label: 'Terlaris', sort: 'best_seller', order: 'desc' },
    { label: 'Harga Terendah', sort: 'price', order: 'asc' },
    { label: 'Harga Tertinggi', sort: 'price', order: 'desc' },
] as const;

const formatCount = new Intl.NumberFormat('id-ID');

function HomeLink({
    href,
    className,
    children,
}: {
    href: string;
    className?: string;
    children: ReactNode;
}) {
    return /^https?:\/\//i.test(href) ? (
        <a href={href} className={className}>
            {children}
        </a>
    ) : (
        <Link href={href} className={className}>
            {children}
        </Link>
    );
}

function Hero({
    banners,
    contactHref,
    filters,
}: {
    banners: (Banner | null)[];
    contactHref: string;
    filters: HeroFilters;
}) {
    const slides: (Banner & { imageAlt?: string })[] = banners.filter(
        (banner): banner is Banner =>
            Boolean(banner?.image_desktop_url || banner?.image_mobile_url),
    );

    if (slides.length === 0) {
        slides.push(defaultBanner);
    }

    if (slides.length === 1) {
        const primary = slides[0];

        for (const { url, alt } of extraHeroPhotos) {
            if (
                url !== primary.image_desktop_url &&
                url !== primary.image_mobile_url
            ) {
                slides.push({
                    ...primary,
                    image_desktop_url: url,
                    image_mobile_url: null,
                    imageAlt: alt,
                });
            }
        }
    }

    const total = slides.length;
    const [index, setIndex] = useState(0);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [paused, setPaused] = useState(false);
    const [size, setSize] = useState('');
    const [color, setColor] = useState('');
    const banner = slides[index % total];
    const href =
        banner.button_url &&
        /^(?:\/(?![/\\])|https?:\/\/)/i.test(banner.button_url)
            ? banner.button_url
            : list.url();

    useEffect(() => {
        if (
            total < 2 ||
            paused ||
            hovered ||
            focused ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        const timer = window.setInterval(
            () => setIndex((current) => (current + 1) % total),
            5000,
        );

        return () => window.clearInterval(timer);
    }, [total, paused, hovered, focused]);

    return (
        <section
            className="shop-home-hero max-md:flex max-md:flex-col"
            aria-labelledby="home-hero-title"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    setFocused(false);
                }
            }}
        >
            <div className="shop-home-hero-caption">
                <h1 id="home-hero-title">{banner.title}</h1>
                <div className="shop-home-hero-intro">
                    <p>{banner.subtitle || defaultBanner.subtitle}</p>
                    <div className="shop-home-hero-actions">
                        <HomeLink
                            href={href}
                            className="shop-home-hero-catalog"
                        >
                            {banner.button_text || 'Lihat katalog'}
                        </HomeLink>
                        <HomeLink
                            href={contactHref}
                            className="shop-home-hero-contact"
                        >
                            <MessageCircle size={16} aria-hidden="true" />
                            <span>Hubungi CS sebelum order</span>
                        </HomeLink>
                    </div>
                </div>
            </div>
            <div className="shop-home-hero-media max-md:order-first max-md:mb-6">
                <HomeLink href={href} className="shop-home-hero-link">
                    <picture>
                        {banner.image_mobile_url && (
                            <source
                                media="(max-width: 767px)"
                                srcSet={banner.image_mobile_url}
                            />
                        )}
                        <img
                            src={
                                banner.image_desktop_url ??
                                banner.image_mobile_url ??
                                defaultBanner.image_desktop_url ??
                                undefined
                            }
                            alt={banner.imageAlt ?? banner.title}
                            fetchPriority={index === 0 ? 'high' : undefined}
                        />
                    </picture>
                </HomeLink>
                {total > 1 && (
                    <div className="shop-home-hero-controls">
                        <button
                            type="button"
                            aria-label="Banner sebelumnya"
                            onClick={() =>
                                setIndex(
                                    (current) => (current + total - 1) % total,
                                )
                            }
                        >
                            <ChevronLeft size={20} aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            aria-label="Banner berikutnya"
                            onClick={() =>
                                setIndex((current) => (current + 1) % total)
                            }
                        >
                            <ChevronRight size={20} aria-hidden="true" />
                        </button>
                        <button
                            className="shop-home-hero-pause"
                            type="button"
                            aria-label={paused ? 'Putar banner' : 'Jeda banner'}
                            onClick={() => setPaused((current) => !current)}
                        >
                            {paused ? (
                                <Play size={16} aria-hidden="true" />
                            ) : (
                                <Pause size={16} aria-hidden="true" />
                            )}
                        </button>
                    </div>
                )}
            </div>
            <div
                className="shop-home-hero-filters"
                role="group"
                aria-label="Filter katalog"
            >
                {filters.sizes.length > 0 && (
                    <div
                        className="shop-home-hero-filter-group"
                        role="group"
                        aria-label="Kapasitas"
                    >
                        <span>Kapasitas</span>
                        {filters.sizes.map((value) => (
                            <button
                                key={value}
                                type="button"
                                className="shop-home-hero-size"
                                aria-pressed={size === value}
                                onClick={() =>
                                    setSize(size === value ? '' : value)
                                }
                            >
                                {value.replace(/^1000\s*ml$/i, '1 L')}
                            </button>
                        ))}
                    </div>
                )}
                {filters.colors.length > 0 && (
                    <div
                        className="shop-home-hero-filter-group"
                        role="group"
                        aria-label="Warna"
                    >
                        <span aria-live="polite">
                            Warna{' '}
                            <strong>
                                {filters.colors.find(({ hex }) => hex === color)
                                    ?.name ?? 'Semua'}
                            </strong>
                        </span>
                        {filters.colors.map(({ name, hex }) => (
                            <button
                                key={hex}
                                type="button"
                                className="shop-home-hero-swatch"
                                aria-label={name}
                                aria-pressed={color === hex}
                                title={name}
                                onClick={() =>
                                    setColor(color === hex ? '' : hex)
                                }
                            >
                                <span style={{ backgroundColor: hex }} />
                            </button>
                        ))}
                    </div>
                )}
                <Link
                    className="shop-home-hero-show"
                    href={list.url({
                        query: {
                            size: size || undefined,
                            color: color || undefined,
                        },
                    })}
                >
                    Tampilkan produk
                </Link>
            </div>
        </section>
    );
}

function CategoryTile({
    href,
    name,
    label,
    image,
}: {
    href: string;
    name: string;
    label: string;
    image?: string | null;
}) {
    return (
        <Link className="shop-home-category" href={href}>
            <div className="shop-home-category-image">
                {image ? (
                    <img src={image} alt="" loading="lazy" decoding="async" />
                ) : (
                    <Grid2X2 size={40} aria-hidden="true" />
                )}
            </div>
            <div className="shop-home-category-label">
                <h3>{name}</h3>
                <p>{label}</p>
                <span className="shop-home-section-link">
                    Lihat Produk <ArrowRight size={13} aria-hidden="true" />
                </span>
            </div>
        </Link>
    );
}

function carouselBounds(scroller: HTMLDivElement) {
    return {
        previous: scroller.scrollLeft > 1,
        next:
            scroller.scrollLeft <
            scroller.scrollWidth - scroller.clientWidth - 1,
    };
}

function FlashSaleTimer() {
    const [time, setTime] = useState(['--', '--', '--']);

    useEffect(() => {
        const tick = () => setTime(flashSaleCountdown(Date.now()));
        tick();
        const interval = window.setInterval(tick, 1000);
        document.addEventListener('visibilitychange', tick);

        return () => {
            window.clearInterval(interval);
            document.removeEventListener('visibilitychange', tick);
        };
    }, []);

    return (
        <span
            role="timer"
            aria-label={`${time[0]} jam ${time[1]} menit ${time[2]} detik menuju pukul 00.00 WIB`}
            className="flex items-center gap-1 text-sm font-semibold text-(--shop-red) tabular-nums"
        >
            {time.map((unit, index) => (
                <span key={index} className="flex items-center gap-1">
                    {index > 0 && ':'}
                    <span className="grid size-8 place-items-center rounded-md bg-(--shop-red) text-white">
                        {unit}
                    </span>
                </span>
            ))}
        </span>
    );
}

function ProductCarousel({
    title,
    products,
    isAuthenticated,
}: {
    title: 'Flash Sale' | 'Best Sellers';
    products: ProductCard[];
    isAuthenticated: boolean;
}) {
    const flashSale = title === 'Flash Sale';
    const headingId = flashSale ? 'home-flash-sale' : 'home-best-sellers';
    const carouselId = flashSale ? 'home-flash-carousel' : 'home-best-carousel';
    const carousel = useRef<HTMLDivElement>(null);
    const [{ previous, next }, setBounds] = useState({
        previous: false,
        next: false,
    });

    useEffect(() => {
        const scroller = carousel.current;

        if (!scroller) {
            return;
        }

        const observer = new ResizeObserver(() =>
            setBounds(carouselBounds(scroller)),
        );
        observer.observe(scroller);

        return () => observer.disconnect();
    }, [products.length]);

    function move(direction: number) {
        const scroller = carousel.current;
        const firstCard = scroller?.firstElementChild;

        if (!scroller || !firstCard) {
            return;
        }

        const step =
            firstCard.getBoundingClientRect().width +
            parseFloat(getComputedStyle(scroller).columnGap);
        scroller.scrollBy({
            left: step * direction,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
                .matches
                ? 'instant'
                : 'smooth',
        });
    }

    return (
        <section
            className="shop-home-section shop-home-best"
            aria-labelledby={headingId}
        >
            <div className="shop-container">
                <div className="shop-home-section-head">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h2
                                id={headingId}
                                className="flex items-center gap-1"
                            >
                                {flashSale && (
                                    <Zap
                                        aria-hidden="true"
                                        className="fill-current text-(--shop-red)"
                                    />
                                )}
                                {title}
                            </h2>
                            {flashSale && <FlashSaleTimer />}
                        </div>
                        <p>
                            {flashSale
                                ? 'Diulang setiap hari pukul 00.00 WIB'
                                : 'Produk favorit pelanggan Tumbler'}
                        </p>
                    </div>
                    {products.length > 0 && (
                        <div className="shop-home-carousel-buttons">
                            <button
                                type="button"
                                aria-label={`${title} sebelumnya`}
                                aria-controls={carouselId}
                                disabled={!previous}
                                onClick={() => move(-1)}
                            >
                                <ChevronLeft size={18} aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                aria-label={`${title} berikutnya`}
                                aria-controls={carouselId}
                                disabled={!next}
                                onClick={() => move(1)}
                            >
                                <ChevronRight size={18} aria-hidden="true" />
                            </button>
                        </div>
                    )}
                </div>
                {products.length > 0 ? (
                    <div
                        id={carouselId}
                        className="shop-home-carousel"
                        ref={carousel}
                        tabIndex={0}
                        aria-label={`Daftar produk ${title}`}
                        onScroll={(event) =>
                            setBounds(carouselBounds(event.currentTarget))
                        }
                    >
                        {products.map((product) => (
                            <ShopProductCard
                                key={product.id + ':' + product.is_wishlisted}
                                product={product}
                                isAuthenticated={isAuthenticated}
                                placement="home"
                            />
                        ))}
                    </div>
                ) : (
                    <p className="shop-home-empty">
                        Belum ada produk Best Sellers.
                    </p>
                )}
            </div>
        </section>
    );
}

function HomeInformation({
    contactHref,
    orderHref,
}: {
    contactHref: string;
    orderHref: string;
}) {
    return (
        <>
            <section className="shop-home-trust" aria-labelledby="home-trust">
                <div className="shop-container">
                    <div className="shop-home-centered">
                        <p className="shop-home-eyebrow">
                            Kenapa Belanja di Tumbler
                        </p>
                        <h2 id="home-trust">
                            Bantuan Belanja dan Pesanan Tumbler
                        </h2>
                    </div>
                    <div className="shop-home-trust-grid">
                        <div>
                            <Package size={32} aria-hidden="true" />
                            <h3>Lacak Pesanan</h3>
                            <p>
                                Lihat status pesanan dan pengiriman dari akun
                                Anda.
                            </p>
                            <Link className="shop-button" href={orderHref}>
                                Cek Pesanan
                            </Link>
                        </div>
                        <div>
                            <MessageCircle size={32} aria-hidden="true" />
                            <h3>Bantuan Belanja</h3>
                            <p>
                                Tanyakan stok, pilihan ukuran, atau detail
                                produk ke tim Tumbler.
                            </p>
                            <HomeLink
                                href={contactHref}
                                className="shop-button shop-button-primary"
                            >
                                Hubungi CS
                            </HomeLink>
                        </div>
                    </div>
                </div>
            </section>
            <section className="shop-home-story" aria-labelledby="home-story">
                <div className="shop-container">
                    <div className="shop-home-story-inner">
                        <div className="shop-home-centered">
                            <p className="shop-home-eyebrow">
                                Tumbler · Botol minum
                            </p>
                            <h2 id="home-story">
                                Botol Minum untuk Sehari-hari
                            </h2>
                            <p>
                                Bandingkan model, warna, dan kapasitas dalam
                                katalog Tumbler.
                            </p>
                            <div className="shop-home-story-highlights">
                                <Link href={list.url()}>
                                    <Package size={16} aria-hidden="true" />{' '}
                                    Pilihan tumbler
                                </Link>
                                <HomeLink href={contactHref}>
                                    <MessageCircle
                                        size={16}
                                        aria-hidden="true"
                                    />{' '}
                                    Bantuan stok dan ukuran
                                </HomeLink>
                            </div>
                        </div>
                        <div className="shop-home-story-grid">
                            {[
                                {
                                    icon: Package,
                                    eyebrow: 'Botol minum',
                                    title: 'Katalog Tumbler',
                                    description:
                                        'Jelajahi tumbler tutup putar dan tumbler sedotan.',
                                    href: list.url(),
                                    label: 'Lihat Katalog',
                                },
                                {
                                    icon: Package,
                                    eyebrow: 'Pilihan terbaru',
                                    title: 'Produk Baru',
                                    description:
                                        'Lihat model terbaru di katalog Tumbler.',
                                    href: list.url({
                                        query: { type: 'new_arrival' },
                                    }),
                                    label: 'Lihat Produk Baru',
                                },
                                {
                                    icon: Mountain,
                                    eyebrow: 'Profil Merek',
                                    title: 'Tentang Tumbler',
                                    description:
                                        'Kenali Tumbler dan pilihan botol minumnya.',
                                    href: about.url(),
                                    label: 'Tentang Kami',
                                },
                            ].map(
                                ({
                                    icon: Icon,
                                    eyebrow,
                                    title,
                                    description,
                                    href,
                                    label,
                                }) => (
                                    <article
                                        key={title}
                                        className="shop-home-story-card"
                                    >
                                        <span className="shop-home-story-tag">
                                            {eyebrow}
                                        </span>
                                        <span className="shop-home-story-icon">
                                            <Icon
                                                size={22}
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <h3>{title}</h3>
                                        <p>{description}</p>
                                        <Link href={href}>
                                            {label}
                                            <ArrowRight
                                                size={14}
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </article>
                                ),
                            )}
                        </div>
                        <div className="shop-home-story-footer shop-home-centered">
                            <h3>Temukan Tumbler Pilihan Anda</h3>
                            <p>
                                Jelajahi katalog atau hubungi kami untuk
                                informasi produk.
                            </p>
                            <div className="shop-home-actions">
                                <HomeLink
                                    href={contactHref}
                                    className="shop-button shop-button-primary"
                                >
                                    Hubungi Tumbler
                                </HomeLink>
                                <Link href={list.url()} className="shop-button">
                                    Jelajahi Katalog
                                    <ArrowRight size={14} aria-hidden="true" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <section
                className="shop-home-features"
                aria-label="Pengiriman dan bantuan"
            >
                <div className="shop-container">
                    <div className="shop-home-feature-grid">
                        <Link href={shipping.url()}>
                            <Truck size={27} aria-hidden="true" />
                            <h2>Pengiriman</h2>
                            <p>Lihat informasi pengiriman pesanan Tumbler.</p>
                        </Link>
                        <HomeLink href={contactHref}>
                            <MessageCircle size={27} aria-hidden="true" />
                            <h2>Bantuan Belanja</h2>
                            <p>
                                Hubungi tim Tumbler untuk pertanyaan seputar
                                produk dan pesanan.
                            </p>
                        </HomeLink>
                    </div>
                </div>
            </section>
        </>
    );
}

export default function Welcome({
    heroBanners,
    heroFilters,
    flashSaleProducts,
    mostLoved,
    homeCategories,
    homePromoCount,
    homeProducts,
    homeSort,
}: Props) {
    const { auth, shop } = usePage<{
        auth: { user: unknown | null };
        shop?: { contact_phone?: string | null };
    }>().props;
    const phone = normalizeWhatsappPhone(shop?.contact_phone);
    const contactHref = phone ? 'https://wa.me/' + phone : contact.url();
    const isAuthenticated = Boolean(auth.user);

    return (
        <ShopLayout showContactWidget={false}>
            <Head title="Tumbler" />
            <div className="shop-home">
                <Hero
                    banners={heroBanners}
                    contactHref={contactHref}
                    filters={heroFilters}
                />
                <section
                    className="shop-home-section shop-home-categories"
                    aria-labelledby="home-categories"
                >
                    <div className="shop-container">
                        <div className="shop-home-section-head">
                            <div>
                                <h2 id="home-categories">Kategori Produk</h2>
                                <p>Pilihan kategori Tumbler</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-4">
                                <Link
                                    href={list.url({
                                        query: { type: 'discount' },
                                    })}
                                    className="shop-home-section-link"
                                >
                                    Promo ({formatCount.format(homePromoCount)})
                                </Link>
                                <Link
                                    href={list.url()}
                                    className="shop-home-section-link"
                                >
                                    Lihat semua
                                    <ArrowRight size={14} aria-hidden="true" />
                                </Link>
                            </div>
                        </div>
                        <div className="shop-home-grid">
                            {homeCategories.slice(0, 4).map((category) => (
                                <CategoryTile
                                    key={category.id}
                                    href={list.url({
                                        query: { category: category.slug },
                                    })}
                                    name={category.name}
                                    label={
                                        formatCount.format(
                                            category.products_count,
                                        ) + ' produk'
                                    }
                                    image={category.image_url}
                                />
                            ))}
                        </div>
                    </div>
                </section>
                {flashSaleProducts.length > 0 && (
                    <ProductCarousel
                        title="Flash Sale"
                        products={flashSaleProducts}
                        isAuthenticated={isAuthenticated}
                    />
                )}
                <ProductCarousel
                    title="Best Sellers"
                    products={mostLoved.map((product) => ({
                        ...product,
                        title: product.name,
                    }))}
                    isAuthenticated={isAuthenticated}
                />
                <section
                    className="shop-home-section shop-home-arrivals"
                    aria-labelledby="home-arrivals"
                >
                    <div className="shop-container">
                        <div className="shop-home-section-head">
                            <div>
                                <h2 id="home-arrivals">Our New Arrivals</h2>
                                <p>Jelajahi katalog Tumbler</p>
                            </div>
                            <nav
                                className="shop-home-tabs shop-chip-row"
                                aria-label="Urutan produk beranda"
                            >
                                {sorts.map(({ label, sort, order }) => (
                                    <Link
                                        key={label}
                                        href={
                                            sort === 'latest'
                                                ? home.url()
                                                : home.url({
                                                      query: { sort, order },
                                                  })
                                        }
                                        only={['homeProducts', 'homeSort']}
                                        preserveScroll
                                        preserveState
                                        aria-current={
                                            homeSort.sort === sort &&
                                            homeSort.order === order
                                                ? 'true'
                                                : undefined
                                        }
                                    >
                                        {homeSort.sort === sort &&
                                            homeSort.order === order && (
                                                <Check
                                                    size={14}
                                                    aria-hidden="true"
                                                />
                                            )}
                                        {label}
                                    </Link>
                                ))}
                            </nav>
                        </div>
                        {homeProducts.length > 0 ? (
                            <div className="shop-home-grid">
                                {homeProducts.map((product) => (
                                    <ShopProductCard
                                        key={
                                            product.id +
                                            ':' +
                                            product.is_wishlisted
                                        }
                                        product={product}
                                        isAuthenticated={isAuthenticated}
                                        placement="home"
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="shop-home-empty">
                                Belum ada produk yang tersedia.
                            </p>
                        )}
                    </div>
                </section>
                <HomeInformation
                    contactHref={contactHref}
                    orderHref={isAuthenticated ? myOrder.url() : login.url()}
                />
            </div>
        </ShopLayout>
    );
}
