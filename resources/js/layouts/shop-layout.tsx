import { Link, usePage } from '@inertiajs/react';
import { MessageCircle, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { Toaster } from '@/components/ui/sonner';
import { normalizeWhatsappPhone } from '@/lib/utils';
import {
    about,
    blog,
    contact,
    gallery,
    list,
    login,
    myOrder,
    newProduct,
} from '@/routes';
import { noReturn, shipping, terms } from '@/routes/policy';

type CatalogLink = { id: number; name: string; slug: string };

type SharedShopProps = {
    auth: { user: unknown | null };
    shop?: {
        cart_count?: number;
        categories?: CatalogLink[];
        featured_collections?: CatalogLink[];
        contact_phone?: string | null;
    };
};

export default function ShopLayout({
    children,
    showContactWidget = true,
}: {
    children: ReactNode;
    showContactWidget?: boolean;
}) {
    const { url, props } = usePage<SharedShopProps>();
    const shop = props.shop;
    const isAuthenticated = Boolean(props.auth.user);
    const categories = (shop?.categories ?? []).map(({ slug, name }) => ({
        label: name,
        href: list.url({ query: { category: slug } }),
    }));
    const collections = (shop?.featured_collections ?? []).map(
        ({ slug, name }) => ({
            label: name,
            href: list.url({ query: { collection: slug } }),
        }),
    );
    const help = [
        {
            label: 'Cek Status Pesanan',
            href: isAuthenticated ? myOrder.url() : login.url(),
        },
        { label: 'Hubungi Kami', href: contact.url() },
        { label: 'Kebijakan Pengiriman', href: shipping.url() },
        { label: 'Kebijakan Retur', href: noReturn.url() },
        { label: 'Syarat & Ketentuan', href: terms.url() },
    ];
    const phone = normalizeWhatsappPhone(shop?.contact_phone);
    const contactHref = phone ? 'https://wa.me/' + phone : contact.url();

    return (
        <div className="shop-surface shop-layout">
            <a href="#shop-main" className="shop-skip-link">
                Lewati ke konten
            </a>
            <Navbar
                cartCount={shop?.cart_count ?? 0}
                categories={categories}
                currentUrl={url}
                isAuthenticated={isAuthenticated}
            />
            <main id="shop-main" className="shop-main" tabIndex={-1}>
                {children}
            </main>
            <Footer
                categories={categories}
                collections={[
                    ...collections,
                    { label: 'Produk Baru', href: newProduct.url() },
                    { label: 'Tentang Tumbler', href: about.url() },
                    { label: 'Galeri', href: gallery.url() },
                    { label: 'Jurnal', href: blog.url() },
                ]}
                help={help}
                contactHref={contactHref}
                contactPhone={phone}
            />
            {showContactWidget &&
                (phone ? (
                    <a
                        className="shop-contact-widget shop-button-primary"
                        href={contactHref}
                        aria-label="Chat CS WhatsApp"
                    >
                        <MessageCircle size={33} aria-hidden="true" />
                        <Phone
                            className="shop-contact-handset"
                            size={15}
                            aria-hidden="true"
                        />
                    </a>
                ) : (
                    <Link
                        className="shop-contact-widget shop-button-primary"
                        href={contactHref}
                        aria-label="Hubungi Tumbler"
                    >
                        <MessageCircle size={30} aria-hidden="true" />
                    </Link>
                ))}
            <Toaster />
        </div>
    );
}
