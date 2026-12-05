import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowUpRight,
    Check,
    ChevronDown,
    ChevronUp,
    Headphones,
    Heart,
    MessageCircle,
    Minus,
    Package,
    PackageCheck,
    Plus,
    ShieldCheck,
    Truck,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { toast } from 'sonner';

import { addProductVariantToCart as addProductVariantToCartRoute } from '@/actions/App/Http/Controllers/Customer/CartController';
import {
    destroyProduct as removeWishlistProduct,
    store as addWishlistItem,
} from '@/actions/App/Http/Controllers/Customer/WishlistController';
import HTMLRender from '@/components/HTMLRender';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import ShopLayout from '@/layouts/shop-layout';
import { cart, contact, detail, list } from '@/routes';

type Variant = {
    id: number;
    sku: string | null;
    color_name: string | null;
    color_hex: string | null;
    size: string | null;
    regular_price?: number | null;
    sale_price?: number | null;
    stock: number;
    reserved_stock: number;
    available_stock: number;
    cart_quantity: number;
    image_url: string | null;
};

type ProductCard = {
    id: number;
    slug: string;
    title: string;
    sku: string | null;
    price: number | null;
    sale_price: number | null;
    image: string | null;
    badge: string | null;
    category: string | null;
    category_slug: string | null;
    collection: string | null;
    collection_slug: string | null;
    colors: Array<{
        name: string | null;
        hex: string;
    }>;
    sizes: string[];
    available_stock: number;
};

type ProductDetail = ProductCard & {
    description: string | null;
    images: Array<{
        url: string;
        alt: string;
    }>;
    variants: Variant[];
    is_wishlisted: boolean;
};

type Props = {
    product: ProductDetail;
    relatedProducts: ProductCard[];
    recentProducts: ProductCard[];
};

const formatPrice = (value: number | null) =>
    value === null
        ? 'Belum tersedia'
        : new Intl.NumberFormat('id-ID', {
              style: 'currency',
              currency: 'IDR',
              maximumFractionDigits: 0,
          }).format(value);

const variantColor = (variant: Variant) =>
    variant.color_name || variant.color_hex || '';

export default function DetailProduct({
    product,
    relatedProducts,
    recentProducts,
}: Props) {
    return (
        <DetailProductContent
            key={product.id}
            product={product}
            relatedProducts={relatedProducts}
            recentProducts={recentProducts}
        />
    );
}

function DetailProductContent({
    product,
    relatedProducts,
    recentProducts,
}: Props) {
    const variants = useMemo(
        () =>
            [...product.variants].sort((left, right) => {
                const leftAvailable = left.available_stock > 0 ? 1 : 0;
                const rightAvailable = right.available_stock > 0 ? 1 : 0;

                if (leftAvailable !== rightAvailable) {
                    return rightAvailable - leftAvailable;
                }

                return left.id - right.id;
            }),
        [product.variants],
    );
    const gallery = useMemo(() => {
        const images = product.images.length > 0 ? product.images : [];

        if (images.length > 0) {
            return images;
        }

        return [];
    }, [product]);
    const colorVariants = useMemo(
        () =>
            variants
                .filter((variant) => variantColor(variant))
                .filter(
                    (variant, index, variants) =>
                        variants.findIndex(
                            (candidate) =>
                                variantColor(candidate) ===
                                variantColor(variant),
                        ) === index,
                ),
        [variants],
    );
    const initialVariant = useMemo(
        () =>
            variants.find((variant) => variant.available_stock > 0) ??
            variants[0],
        [variants],
    );
    const [mainImage, setMainImage] = useState<string | null>(
        gallery[0]?.url ?? null,
    );
    const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
        initialVariant?.id ?? null,
    );
    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(product.is_wishlisted);
    const [isWishlistProcessing, setIsWishlistProcessing] = useState(false);
    const cartForm = useForm<{
        quantity: number;
        product_variant_id?: number;
    }>({
        quantity: 1,
    });

    const selectedVariant = useMemo(
        () =>
            variants.find((variant) => variant.id === selectedVariantId) ??
            initialVariant,
        [initialVariant, selectedVariantId, variants],
    );
    const selectedColor = selectedVariant ? variantColor(selectedVariant) : '';
    const sizeVariants = variants
        .filter(
            (variant) =>
                variant.size && variantColor(variant) === selectedColor,
        )
        .filter(
            (variant, index, matching) =>
                matching.findIndex(
                    (candidate) => candidate.size === variant.size,
                ) === index,
        );

    const variantPrice = selectedVariant
        ? (selectedVariant.sale_price ?? selectedVariant.regular_price ?? null)
        : (product.sale_price ?? product.price);
    const basePrice = selectedVariant
        ? (selectedVariant.regular_price ?? null)
        : product.price;
    const selectedAvailableStock =
        selectedVariant?.available_stock ?? product.available_stock;
    const selectedCartQuantity = selectedVariant?.cart_quantity ?? 0;
    const remainingStock = Math.max(
        0,
        selectedAvailableStock - selectedCartQuantity,
    );
    const maxQuantity = Math.max(1, selectedAvailableStock);
    const effectiveQuantity = Math.min(quantity, maxQuantity);
    const cartStockExceeded =
        selectedVariant !== undefined &&
        selectedCartQuantity + effectiveQuantity > selectedAvailableStock;
    const isAvailable =
        product.available_stock > 0 &&
        selectedAvailableStock > 0 &&
        basePrice !== null;
    const productDescription = product.description;
    const railProducts =
        relatedProducts.length > 0 ? relatedProducts : recentProducts;

    const decreaseQuantity = () => {
        const nextQuantity = Math.max(1, effectiveQuantity - 1);

        setQuantity(nextQuantity);
        cartForm.setData('quantity', nextQuantity);
    };
    const increaseQuantity = () => {
        const nextQuantity = Math.min(maxQuantity, effectiveQuantity + 1);

        setQuantity(nextQuantity);
        cartForm.setData('quantity', nextQuantity);
    };
    const selectVariant = (variantId: number | null) => {
        setSelectedVariantId(variantId);
        setQuantity(1);
        cartForm.setData('quantity', 1);

        const nextVariant = variants.find(
            (variant) => variant.id === variantId,
        );

        setMainImage(nextVariant?.image_url ?? gallery[0]?.url ?? null);
    };

    const addProductVariantToCart = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!selectedVariant || !isAvailable || cartForm.processing) {
            return;
        }

        if (cartStockExceeded) {
            toast.error('Cart quantity exceeds available stock.');

            return;
        }

        cartForm.setData('quantity', effectiveQuantity);
        cartForm.submit(addProductVariantToCartRoute(selectedVariant.id), {
            preserveScroll: true,
        });
    };

    const buyItNow = () => {
        if (!selectedVariant || !isAvailable || cartForm.processing) {
            return;
        }

        if (selectedCartQuantity > 0) {
            router.visit(cart.url());

            return;
        }

        if (cartStockExceeded) {
            toast.error('Cart quantity exceeds available stock.');

            return;
        }

        cartForm.setData('quantity', effectiveQuantity);
        cartForm.submit(addProductVariantToCartRoute(selectedVariant.id), {
            preserveScroll: true,
            onSuccess: () => router.visit(cart.url()),
        });
    };

    const toggleWishlist = () => {
        if (isWishlistProcessing) {
            return;
        }

        setIsWishlistProcessing(true);

        const options = {
            preserveScroll: true,
            onSuccess: () => setIsWishlisted((current) => !current),
            onFinish: () => setIsWishlistProcessing(false),
        };

        if (isWishlisted) {
            router.delete(removeWishlistProduct.url(product.id), options);

            return;
        }

        router.post(addWishlistItem.url(product.id), {}, options);
    };

    return (
        <ShopLayout>
            <Head title={`${product.title} - Tumbler`} />

            <main className="bg-white text-ink">
                <div className="mx-auto max-w-[1760px] px-4 py-5 md:px-8 md:py-6">
                    <Breadcrumb product={product} />

                    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-x-12 lg:gap-y-6 xl:grid-cols-[940px_1fr]">
                        <FadeInOnScroll className="lg:col-start-1 lg:row-start-1">
                            <ProductGallery
                                gallery={gallery}
                                mainImage={mainImage}
                                productTitle={product.title}
                                onSelectImage={setMainImage}
                            />
                        </FadeInOnScroll>

                        <FadeInOnScroll
                            className="lg:col-start-2 lg:row-span-2 lg:row-start-1"
                            delay={80}
                        >
                            <section className="pt-1 lg:pt-6">
                                <ProductHeader
                                    product={product}
                                    price={variantPrice}
                                    basePrice={basePrice}
                                    isWishlisted={isWishlisted}
                                    isWishlistProcessing={isWishlistProcessing}
                                    onToggleWishlist={toggleWishlist}
                                />

                                {colorVariants.length > 0 && (
                                    <StylePicker
                                        variants={variants}
                                        colorVariants={colorVariants}
                                        selectedColor={selectedColor}
                                        onSelectVariant={selectVariant}
                                    />
                                )}

                                {sizeVariants.length > 0 && (
                                    <SizePicker
                                        variants={sizeVariants}
                                        selectedVariantId={selectedVariant?.id}
                                        onSelectVariant={selectVariant}
                                    />
                                )}

                                <form
                                    onSubmit={addProductVariantToCart}
                                    className="mt-5 border-y border-input py-4"
                                >
                                    <div className="grid gap-3 sm:grid-cols-[92px_160px_1fr] sm:items-center">
                                        <label className="text-sm font-black">
                                            Quantity
                                        </label>
                                        <QuantityControl
                                            quantity={effectiveQuantity}
                                            onDecrease={decreaseQuantity}
                                            onIncrease={increaseQuantity}
                                            disableDecrease={quantity <= 1}
                                            disableIncrease={
                                                effectiveQuantity >=
                                                    maxQuantity || !isAvailable
                                            }
                                        />
                                        <button
                                            type="submit"
                                            disabled={
                                                !isAvailable ||
                                                !selectedVariant ||
                                                cartForm.processing
                                            }
                                            className="h-12 bg-primary px-8 text-sm font-black tracking-[0.06em] text-white uppercase transition-colors hover:bg-primary-hover disabled:bg-surface-soft disabled:text-muted-foreground"
                                        >
                                            {cartForm.processing
                                                ? 'Adding...'
                                                : 'Add to Cart'}
                                        </button>
                                    </div>
                                    {cartForm.errors.product_variant_id && (
                                        <p className="mt-3 text-sm font-bold text-destructive">
                                            {cartForm.errors.product_variant_id}
                                        </p>
                                    )}
                                    {selectedCartQuantity > 0 && (
                                        <p
                                            className={`mt-3 text-sm font-bold ${
                                                cartStockExceeded
                                                    ? 'text-destructive'
                                                    : 'text-muted-foreground'
                                            }`}
                                        >
                                            {cartStockExceeded
                                                ? 'Cart quantity exceeds available stock.'
                                                : `In cart: ${selectedCartQuantity}. Remaining stock: ${remainingStock}.`}
                                        </p>
                                    )}
                                </form>

                                <button
                                    type="button"
                                    onClick={buyItNow}
                                    disabled={
                                        !isAvailable ||
                                        !selectedVariant ||
                                        cartForm.processing
                                    }
                                    className="sr-only"
                                >
                                    Buy it now
                                </button>

                                <div className="hidden lg:block">
                                    <ProductShoppingInformation />
                                </div>
                            </section>
                        </FadeInOnScroll>

                        <ProductSpecs productDescription={productDescription} />
                        <div className="lg:hidden">
                            <ProductShoppingInformation />
                        </div>
                    </div>

                    <OtherStyles products={railProducts} />
                </div>
            </main>
        </ShopLayout>
    );
}

function Breadcrumb({ product }: { product: ProductDetail }) {
    return (
        <nav className="mb-6 flex flex-wrap items-center gap-3 text-sm font-medium text-ink">
            <Link href={list.url()} className="hover:text-primary">
                Shop
            </Link>
            <span className="text-muted-foreground">/</span>
            {product.category && (
                <>
                    <Link
                        href={list.url({
                            query: { category: product.category_slug },
                        })}
                        className="hover:text-primary"
                    >
                        {product.category}
                    </Link>
                    <span className="text-muted-foreground">/</span>
                </>
            )}
            <span>{product.collection ?? product.title}</span>
        </nav>
    );
}

function ProductGallery({
    gallery,
    mainImage,
    productTitle,
    onSelectImage,
}: {
    gallery: Array<{ url: string; alt: string }>;
    mainImage: string | null;
    productTitle: string;
    onSelectImage: (image: string) => void;
}) {
    const thumbnailRef = useRef<HTMLDivElement>(null);
    const activeIndex = gallery.findIndex((image) => image.url === mainImage);

    useEffect(() => {
        const container = thumbnailRef.current;
        const activeThumbnail = container?.querySelector<HTMLButtonElement>(
            '[aria-pressed="true"]',
        );

        if (!container || !activeThumbnail) {
            return;
        }

        container.scrollTo({
            left:
                activeThumbnail.offsetLeft -
                (container.clientWidth - activeThumbnail.offsetWidth) / 2,
            top:
                activeThumbnail.offsetTop -
                (container.clientHeight - activeThumbnail.offsetHeight) / 2,
            behavior: 'smooth',
        });
    }, [gallery, mainImage]);

    return (
        <section className="grid min-w-0 gap-4 md:grid-cols-[110px_1fr]">
            <div className="order-2 flex min-w-0 items-center gap-3 md:order-1 md:flex-col">
                {gallery.length > 0 && (
                    <button
                        type="button"
                        onClick={() =>
                            onSelectImage(gallery[activeIndex - 1].url)
                        }
                        disabled={activeIndex <= 0}
                        className="flex h-11 w-11 shrink-0 items-center justify-center transition-colors hover:text-primary disabled:cursor-not-allowed disabled:text-muted-foreground"
                        aria-label="Previous product image"
                    >
                        <ChevronUp
                            className="-rotate-90 md:rotate-0"
                            size={22}
                            strokeWidth={1.8}
                        />
                    </button>
                )}
                <div
                    ref={thumbnailRef}
                    className="relative flex min-w-0 flex-1 gap-3 overflow-x-auto pb-1 md:max-h-[540px] md:w-full md:flex-none md:flex-col md:items-center md:overflow-x-hidden md:overflow-y-auto md:pb-0"
                >
                    {gallery.map((image, index) => (
                        <button
                            key={`${image.url}-${index}`}
                            type="button"
                            onClick={() => onSelectImage(image.url)}
                            aria-label={`View ${image.alt || productTitle}, image ${index + 1}`}
                            aria-pressed={mainImage === image.url}
                            className={`h-[84px] w-[100px] shrink-0 border bg-white p-2 transition-colors md:h-[90px] md:w-full md:max-w-[104px] ${
                                mainImage === image.url
                                    ? 'border-primary'
                                    : 'border-hairline hover:border-primary'
                            }`}
                        >
                            <img
                                src={image.url}
                                alt={image.alt}
                                className="h-full w-full object-contain"
                                loading="lazy"
                                decoding="async"
                            />
                        </button>
                    ))}
                </div>
                {gallery.length > 0 && (
                    <button
                        type="button"
                        onClick={() =>
                            onSelectImage(gallery[activeIndex + 1].url)
                        }
                        disabled={
                            activeIndex < 0 || activeIndex >= gallery.length - 1
                        }
                        className="flex h-11 w-11 shrink-0 items-center justify-center transition-colors hover:text-primary disabled:cursor-not-allowed disabled:text-muted-foreground"
                        aria-label="Next product image"
                    >
                        <ChevronDown
                            className="-rotate-90 md:rotate-0"
                            size={22}
                            strokeWidth={1.8}
                        />
                    </button>
                )}
            </div>

            <div className="group relative order-1 flex min-h-[420px] items-center justify-center border border-hairline bg-white p-5 md:order-2 lg:min-h-[560px] xl:min-h-[640px]">
                {mainImage ? (
                    <img
                        src={mainImage}
                        alt={productTitle}
                        className="h-full max-h-[620px] w-full object-contain transition-transform duration-700 group-hover:scale-[1.02]"
                        decoding="async"
                    />
                ) : (
                    <p className="text-sm font-bold text-muted-foreground">
                        No product image available.
                    </p>
                )}
                {mainImage && <></>}
            </div>
        </section>
    );
}

function ProductHeader({
    product,
    price,
    basePrice,
    isWishlisted,
    isWishlistProcessing,
    onToggleWishlist,
}: {
    product: ProductDetail;
    price: number | null;
    basePrice: number | null;
    isWishlisted: boolean;
    isWishlistProcessing: boolean;
    onToggleWishlist: () => void;
}) {
    const hasSale = price !== null && basePrice !== null && price < basePrice;

    return (
        <header className="relative pr-14">
            {(product.collection ?? product.category) && (
                <p className="mb-3 text-xs font-black tracking-[0.08em] text-primary uppercase">
                    {product.collection ?? product.category}
                </p>
            )}
            <h1 className="shop-page-title max-w-[720px] text-[30px] leading-[0.98] tracking-normal text-ink uppercase md:text-[38px]">
                {product.title}
            </h1>
            <button
                type="button"
                onClick={onToggleWishlist}
                disabled={isWishlistProcessing}
                className="absolute top-8 right-0 flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-primary disabled:opacity-45"
                aria-label={
                    isWishlisted
                        ? 'Remove product from wishlist'
                        : 'Add product to wishlist'
                }
            >
                <Heart
                    size={29}
                    fill={isWishlisted ? 'currentColor' : 'none'}
                    strokeWidth={1.7}
                />
            </button>

            <div className="mt-5 flex flex-wrap items-end gap-3">
                <span
                    className={`text-[28px] leading-none font-black tabular-nums ${hasSale ? 'text-sale' : ''}`}
                >
                    {formatPrice(price)}
                </span>
                {hasSale && (
                    <span className="text-base font-bold text-muted-foreground tabular-nums line-through">
                        {formatPrice(basePrice)}
                    </span>
                )}
            </div>
        </header>
    );
}

function StylePicker({
    variants,
    colorVariants,
    selectedColor,
    onSelectVariant,
}: {
    variants: Variant[];
    colorVariants: Variant[];
    selectedColor: string;
    onSelectVariant: (variantId: number | null) => void;
}) {
    return (
        <section className="mt-6">
            <h2 className="mb-3 text-sm font-black uppercase">Warna</h2>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {colorVariants.slice(0, 8).map((variant) => {
                    const colorAvailable = variants.some(
                        (candidate) =>
                            variantColor(candidate) === variantColor(variant) &&
                            candidate.available_stock > 0,
                    );
                    const isSelected = selectedColor === variantColor(variant);
                    const variantImage = variant.image_url;

                    return (
                        <button
                            key={variantColor(variant)}
                            type="button"
                            disabled={!colorAvailable}
                            aria-pressed={isSelected}
                            onClick={() => {
                                const nextVariant = variants.find(
                                    (candidate) =>
                                        variantColor(candidate) ===
                                            variantColor(variant) &&
                                        candidate.available_stock > 0,
                                );

                                onSelectVariant(nextVariant?.id ?? variant.id);
                            }}
                            className={`border p-2 text-left transition-colors ${
                                isSelected
                                    ? 'border-primary bg-surface-soft text-primary'
                                    : 'border-input bg-white hover:border-primary'
                            } ${!colorAvailable ? 'cursor-not-allowed opacity-45' : ''}`}
                        >
                            <span className="block aspect-[1.7] bg-surface-soft p-1">
                                {variantImage ? (
                                    <img
                                        src={variantImage}
                                        alt={variant.color_name ?? ''}
                                        className="h-full w-full object-contain"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                ) : (
                                    <span
                                        aria-hidden="true"
                                        className="block h-full w-full border border-input"
                                        style={{
                                            backgroundColor:
                                                variant.color_hex ?? undefined,
                                        }}
                                    />
                                )}
                            </span>
                            {(variant.color_name ?? variant.color_hex) && (
                                <span className="mt-2 flex items-center gap-1.5 text-[11px] font-black uppercase">
                                    {isSelected && (
                                        <Check
                                            size={14}
                                            aria-hidden="true"
                                            className="shrink-0"
                                        />
                                    )}
                                    <span className="truncate">
                                        {variant.color_name ??
                                            variant.color_hex}
                                    </span>
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

function SizePicker({
    variants,
    selectedVariantId,
    onSelectVariant,
}: {
    variants: Variant[];
    selectedVariantId: number | undefined;
    onSelectVariant: (variantId: number) => void;
}) {
    return (
        <section className="mt-5">
            <h2 className="mb-3 text-sm font-black uppercase">Kapasitas</h2>
            <div className="flex flex-wrap gap-2">
                {variants.map((variant) => {
                    const isAvailable = variant.available_stock > 0;
                    const isSelected = selectedVariantId === variant.id;

                    return (
                        <button
                            key={variant.id}
                            type="button"
                            disabled={!isAvailable}
                            aria-pressed={isSelected}
                            onClick={() => onSelectVariant(variant.id)}
                            className={`min-h-10 min-w-14 border px-4 text-sm font-black transition-colors ${
                                !isAvailable
                                    ? 'cursor-not-allowed border-hairline text-muted-foreground'
                                    : isSelected
                                      ? 'border-primary text-primary'
                                      : 'border-input hover:border-primary'
                            }`}
                        >
                            {variant.size}
                            {!isAvailable && ' · Habis'}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

function QuantityControl({
    quantity,
    onDecrease,
    onIncrease,
    disableDecrease,
    disableIncrease,
}: {
    quantity: number;
    onDecrease: () => void;
    onIncrease: () => void;
    disableDecrease: boolean;
    disableIncrease: boolean;
}) {
    return (
        <div className="inline-grid h-12 w-[150px] grid-cols-3 border border-input bg-white text-base font-black">
            <button
                type="button"
                onClick={onDecrease}
                disabled={disableDecrease}
                className="flex items-center justify-center text-muted-foreground transition-colors hover:bg-surface-soft hover:text-ink disabled:opacity-35"
                aria-label="Decrease quantity"
            >
                <Minus size={18} strokeWidth={2} />
            </button>
            <span className="flex items-center justify-center tabular-nums">
                {quantity}
            </span>
            <button
                type="button"
                onClick={onIncrease}
                disabled={disableIncrease}
                className="flex items-center justify-center transition-colors hover:bg-surface-soft hover:text-primary disabled:opacity-35"
                aria-label="Increase quantity"
            >
                <Plus size={20} strokeWidth={2.4} />
            </button>
        </div>
    );
}

function ProductShoppingInformation() {
    const [openSection, setOpenSection] = useState<string | null>(null);
    const benefits = [
        { title: 'Secure Shopping', icon: ShieldCheck },
        { title: 'Careful Packaging', icon: PackageCheck },
        { title: 'Customer Support', icon: Headphones },
    ];
    const shippingInformation = [
        {
            title: 'Shipping Information',
            body: 'Shipping options and delivery costs are calculated during checkout.',
            icon: Truck,
        },
        {
            title: 'Order Processing',
            body: 'Orders are prepared for shipment after payment confirmation.',
            icon: Package,
        },
    ];
    const sections = [
        {
            title: 'Product Care Guide',
            content: [
                'Clean the product gently using appropriate cleaning materials.',
                'Avoid prolonged exposure to excessive moisture and direct heat.',
                'Store in a clean, dry environment when not in use.',
            ],
        },
        {
            title: 'Shipping & Delivery',
            content: [
                'Shipping options are displayed during checkout.',
                'Delivery costs depend on the destination and selected shipping service.',
                'Order details can be reviewed before completing checkout.',
            ],
        },
        {
            title: 'Returns & Exchanges',
            content:
                'For questions about returns, exchanges, or order issues, please contact our customer support team.',
        },
    ];

    return (
        <section aria-label="Shopping information" className="mt-5 space-y-4">
            <ul className="grid grid-cols-3 divide-x divide-hairline py-3">
                {benefits.map(({ title, icon: Icon }) => (
                    <li
                        key={title}
                        className="flex min-w-0 flex-col items-center gap-2 px-2 text-center"
                    >
                        <Icon
                            aria-hidden="true"
                            className="h-5 w-5 text-primary"
                            strokeWidth={1.7}
                        />
                        <span className="text-xs leading-4 font-semibold">
                            {title}
                        </span>
                    </li>
                ))}
            </ul>

            <section
                aria-label="Shipping and order information"
                className="divide-y divide-hairline rounded-lg border border-hairline bg-white"
            >
                {shippingInformation.map(({ title, body, icon: Icon }) => (
                    <div key={title} className="flex items-start gap-3 p-4">
                        <Icon
                            aria-hidden="true"
                            className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                            strokeWidth={1.7}
                        />
                        <div className="min-w-0">
                            <h3 className="text-sm font-semibold">{title}</h3>
                            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                {body}
                            </p>
                        </div>
                    </div>
                ))}
            </section>

            <section
                aria-label="Product information"
                className="border-t border-hairline"
            >
                {sections.map((item) => {
                    const isOpen = openSection === item.title;

                    return (
                        <Collapsible
                            key={item.title}
                            open={isOpen}
                            onOpenChange={(nextOpen) =>
                                setOpenSection(nextOpen ? item.title : null)
                            }
                            className="border-b border-hairline"
                        >
                            <h3>
                                <CollapsibleTrigger className="flex min-h-12 w-full items-center justify-between gap-3 py-4 text-left text-sm font-semibold transition-colors hover:text-muted-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                                    {item.title}
                                    {isOpen ? (
                                        <Minus
                                            aria-hidden="true"
                                            className="h-4 w-4 shrink-0"
                                        />
                                    ) : (
                                        <Plus
                                            aria-hidden="true"
                                            className="h-4 w-4 shrink-0"
                                        />
                                    )}
                                </CollapsibleTrigger>
                            </h3>
                            <CollapsibleContent className="overflow-hidden duration-200 motion-safe:data-[state=closed]:animate-collapsible-up motion-safe:data-[state=open]:animate-collapsible-down">
                                <div className="pb-4 text-xs leading-5 text-muted-foreground">
                                    {Array.isArray(item.content) ? (
                                        <ul className="list-disc space-y-2 pl-4">
                                            {item.content.map((text) => (
                                                <li key={text}>{text}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p>{item.content}</p>
                                    )}
                                </div>
                            </CollapsibleContent>
                        </Collapsible>
                    );
                })}
            </section>

            <section
                aria-label="Customer support"
                className="rounded-lg border border-hairline bg-white p-4"
            >
                <div className="flex items-start gap-3">
                    <MessageCircle
                        aria-hidden="true"
                        className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                        strokeWidth={1.7}
                    />
                    <div className="min-w-0">
                        <h3 className="text-sm font-semibold">Need Help?</h3>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Have questions about this product? Our team is here
                            to help.
                        </p>
                        <Link
                            href={contact.url()}
                            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-md border border-hairline bg-surface-soft px-3 text-xs font-semibold transition-colors hover:border-primary hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                            Chat With Us
                            <ArrowUpRight
                                aria-hidden="true"
                                className="h-4 w-4"
                            />
                        </Link>
                    </div>
                </div>
            </section>
        </section>
    );
}

function ProductSpecs({
    productDescription,
}: {
    productDescription: string | null;
}) {
    const description = productDescription?.trim();

    if (!description) {
        return null;
    }

    return (
        <FadeInOnScroll className="lg:col-start-1 lg:row-start-2" delay={40}>
            <section className="border-t border-hairline py-6 sm:py-8">
                <h2 className="text-lg font-black uppercase sm:text-xl">
                    Product Description
                </h2>
                {description && (
                    <HTMLRender
                        html={description}
                        className="mt-4 text-sm leading-7 font-medium break-words text-ink sm:text-base [&_a]:text-primary [&_h1]:text-xl [&_h2]:text-lg [&_ol]:mt-3 [&_p+p]:mt-3 [&_strong]:font-black [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
                    />
                )}
            </section>
        </FadeInOnScroll>
    );
}

function OtherStyles({ products }: { products: ProductCard[] }) {
    if (products.length === 0) {
        return null;
    }

    return (
        <FadeInOnScroll className="mt-6">
            <h2 className="mb-2 text-2xl font-black tracking-normal uppercase">
                Other Recommendations
            </h2>
            <div className="grid gap-5 md:grid-cols-3 xl:grid-cols-6">
                {products.slice(0, 6).map((product) => (
                    <Link
                        key={product.id}
                        href={detail.url({ query: { product: product.slug } })}
                        className="group border border-hairline bg-white p-4 transition-colors hover:border-primary"
                    >
                        <div className="aspect-[1.7] bg-surface-soft p-2">
                            {product.image && (
                                <img
                                    src={product.image}
                                    alt={product.title}
                                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                                    loading="lazy"
                                    decoding="async"
                                />
                            )}
                        </div>
                        <div className="mt-4 flex items-end justify-between gap-3">
                            <h3 className="line-clamp-2 text-sm leading-tight font-black uppercase">
                                {product.title}
                            </h3>
                            <span
                                className={`shrink-0 text-sm font-black tabular-nums ${product.sale_price != null ? 'text-sale' : ''}`}
                            >
                                {formatPrice(
                                    product.sale_price ?? product.price,
                                )}
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </FadeInOnScroll>
    );
}

function FadeInOnScroll({
    children,
    className = '',
    delay = 0,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
}) {
    const [visible, setVisible] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = ref.current;

        if (!element) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            { rootMargin: '0px 0px -12% 0px', threshold: 0.16 },
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={`${className} transition-all duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 ${
                visible
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-6 opacity-0'
            }`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
}
