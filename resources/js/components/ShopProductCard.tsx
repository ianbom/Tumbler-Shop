import { Link, router, useHttp } from '@inertiajs/react';
import { Heart, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import {
    destroyProduct as removeWishlistProduct,
    store as addWishlistItem,
} from '@/actions/App/Http/Controllers/Customer/WishlistController';
import { detail, list, login } from '@/routes';

export type ProductCard = {
    id: number;
    slug: string;
    title: string;
    price: number | null;
    sale_price: number | null;
    image: string | null;
    badge: string | null;
    label: string | null;
    category: string | null;
    category_slug: string | null;
    available_stock: number;
    is_wishlisted: boolean;
    is_featured: boolean;
};

const rupiah = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const formatPrice = (price: number | null) =>
    price === null ? 'Belum tersedia' : 'Rp ' + rupiah.format(price);

export default function ShopProductCard({
    product,
    isAuthenticated,
    placement = 'catalog',
}: {
    product: ProductCard;
    isAuthenticated: boolean;
    placement?: 'catalog' | 'home' | 'detail';
}) {
    const [isWishlisted, setIsWishlisted] = useState(product.is_wishlisted);
    const wishlist = useHttp();
    const ProductHeading = placement === 'catalog' ? 'h2' : 'h3';
    const productHref = detail.url({ query: { product: product.slug } });
    const soldOut = product.available_stock <= 0;
    const onSale =
        product.price !== null &&
        product.sale_price !== null &&
        product.sale_price < product.price;
    const discount =
        onSale && product.label?.endsWith('%') ? '-' + product.label : null;
    const badge = product.is_featured
        ? 'Unggulan'
        : product.badge === 'SALE'
          ? null
          : product.badge;

    async function toggleWishlist() {
        if (!isAuthenticated) {
            router.visit(login.url());

            return;
        }

        const previous = isWishlisted;
        setIsWishlisted(!previous);

        try {
            await wishlist.submit(
                previous
                    ? removeWishlistProduct(product.id)
                    : addWishlistItem(product.id),
            );
            router.reload({
                only: [
                    'shop',
                    ...(placement === 'home'
                        ? ['homeProducts', 'mostLoved', 'flashSaleProducts']
                        : []),
                    ...(placement === 'detail'
                        ? ['relatedProducts', 'recentProducts']
                        : []),
                ],
            });
        } catch {
            setIsWishlisted(previous);
            toast.error('Wishlist gagal diperbarui.');
        }
    }

    return (
        <article className="shop-product" data-sold-out={soldOut || undefined}>
            <div className="shop-product-media">
                <Link
                    className="shop-product-image"
                    href={productHref}
                    aria-label={product.title}
                >
                    {product.image ? (
                        <img
                            src={product.image}
                            alt=""
                            loading="lazy"
                            decoding="async"
                        />
                    ) : (
                        <ShoppingBag size={42} aria-hidden="true" />
                    )}
                </Link>
                {badge && <span className="shop-product-badge">{badge}</span>}
                {soldOut ? (
                    <span className="shop-sold-out-stamp" aria-hidden="true">
                        Sold
                        <br />
                        Out
                    </span>
                ) : (
                    onSale && (
                        <>
                            <span className="shop-sale-ribbon">Sale</span>
                            {discount && (
                                <span className="shop-discount">
                                    {discount}
                                </span>
                            )}
                        </>
                    )
                )}
                <button
                    className="shop-wishlist"
                    type="button"
                    aria-label={'Wishlist: ' + product.title}
                    aria-pressed={isWishlisted}
                    disabled={wishlist.processing}
                    onClick={toggleWishlist}
                >
                    <Heart size={16} aria-hidden="true" />
                </button>
            </div>
            <div className="shop-product-body">
                {product.category && (
                    <Link
                        className="shop-product-category"
                        href={list.url({
                            query: { category: product.category_slug },
                        })}
                    >
                        {product.category}
                    </Link>
                )}
                <ProductHeading className="shop-product-name">
                    <Link href={productHref}>{product.title}</Link>
                </ProductHeading>
                <div className="shop-product-foot">
                    <div className="shop-product-prices">
                        {product.price !== null && (
                            <span className="text-xs text-muted-foreground">
                                Mulai dari
                            </span>
                        )}
                        <span data-sale={onSale || undefined}>
                            {formatPrice(product.sale_price ?? product.price)}
                        </span>
                        {onSale && <del>{formatPrice(product.price)}</del>}
                    </div>
                    {soldOut ? (
                        <span
                            className="shop-product-action"
                            aria-disabled="true"
                        >
                            Stok Habis
                        </span>
                    ) : (
                        <Link
                            className="shop-product-action"
                            href={productHref}
                        >
                            Pilih Varian
                        </Link>
                    )}
                </div>
            </div>
        </article>
    );
}
