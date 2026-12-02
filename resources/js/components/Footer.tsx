import { Link } from '@inertiajs/react';
import { MessageCircle } from 'lucide-react';
import type { ShopLink } from '@/components/Navbar';
import { home, list } from '@/routes';

type FooterProps = {
    categories: ShopLink[];
    collections: ShopLink[];
    help: ShopLink[];
    contactHref: string;
    contactPhone: string | null;
};

export default function Footer({
    categories,
    collections,
    help,
    contactHref,
    contactPhone,
}: FooterProps) {
    const categoryLinks = [
        {
            href: list.url({ query: { type: 'featured' } }),
            label: '★ Produk Unggulan',
        },
        ...categories,
    ];
    const popularLinks = [
        ...collections,
        ...categories,
        {
            href: list.url({ query: { sort: 'best_seller' } }),
            label: 'Best Sellers',
        },
    ];
    const contactLabel = contactPhone
        ? 'Chat CS WhatsApp (+' + contactPhone + ')'
        : 'Hubungi Kami';

    return (
        <footer id="contact" className="shop-footer">
            <div className="shop-container shop-footer-inner">
                <div className="shop-footer-grid">
                    <div>
                        <Link className="shop-footer-brand" href={home.url()}>
                            AxeGear
                        </Link>
                        <p>
                            Perlengkapan untuk trail, enduro, dan aktivitas
                            outdoor. Temukan produk yang sesuai dengan kebutuhan
                            berkendara Anda.
                        </p>
                    </div>
                    <div>
                        <h2>Kategori &amp; Koleksi</h2>
                        <ul>
                            {categoryLinks
                                .slice(0, 8)
                                .map(({ href, label }) => (
                                    <li key={href}>
                                        <Link href={href}>{label}</Link>
                                    </li>
                                ))}
                        </ul>
                    </div>
                    <div>
                        <h2>Bantuan &amp; Layanan</h2>
                        <ul>
                            {help.map(({ href, label }) => (
                                <li key={href}>
                                    <Link href={href}>{label}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h2>Customer Care</h2>
                        <p className="shop-footer-note">
                            Hubungi tim AxeGear untuk bantuan ukuran, stok, dan
                            pesanan.
                        </p>
                        {contactPhone ? (
                            <a
                                className="shop-footer-contact"
                                href={contactHref}
                            >
                                <MessageCircle size={18} aria-hidden="true" />
                                {contactLabel}
                            </a>
                        ) : (
                            <Link
                                className="shop-footer-contact"
                                href={contactHref}
                            >
                                <MessageCircle size={18} aria-hidden="true" />
                                {contactLabel}
                            </Link>
                        )}
                        <h3>Metode Pembayaran</h3>
                        <span className="shop-footer-payment">QRIS</span>
                    </div>
                </div>
                <nav
                    className="shop-footer-popular"
                    aria-label="Koleksi populer"
                >
                    <h2>Koleksi Populer</h2>
                    <div>
                        {popularLinks.map(({ href, label }) => (
                            <Link key={href} href={href}>
                                {label}
                            </Link>
                        ))}
                    </div>
                </nav>
                <div className="shop-footer-bottom">
                    <p>
                        © {new Date().getFullYear()} AxeGear. Seluruh hak cipta
                        dilindungi.
                    </p>
                    <p>AxeGear · Performance Gear</p>
                </div>
            </div>
        </footer>
    );
}
