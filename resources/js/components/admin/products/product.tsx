import { Link, router } from '@inertiajs/react';
import { edit, archive, publish } from '@/routes/admin/products';
export type Options = {
    categories: { id: number; name: string }[];
    statuses: Product['status'][];
};
export type GalleryImage = {
    id?: number;
    image_url: string | null;
    alt_text: string | null;
    sort_order: number;
    is_primary: boolean;
};
export type Variant = {
    id?: number;
    sku: string;
    color_name: string | null;
    color_hex: string | null;
    size: string | null;
    regular_price: number | string | null;
    sale_price: number | string | null;
    stock: number;
    reserved_stock: number;
    weight: number | null;
    length: number | null;
    width: number | null;
    height: number | null;
    image_url: string | null;
    is_active: boolean;
};
export type Product = {
    id: number;
    name: string;
    slug: string;
    sku: string | null;
    description: string | null;
    category_id: number | null;
    status: 'published' | 'draft' | 'archived';
    is_featured: boolean;
    is_new_arrival: boolean;
    is_best_seller: boolean;
    images: GalleryImage[];
    variants: Variant[];
};
export type Row = Pick<
    Product,
    | 'id'
    | 'name'
    | 'slug'
    | 'sku'
    | 'status'
    | 'is_featured'
    | 'is_new_arrival'
    | 'is_best_seller'
> & {
    category: string | null;
    thumbnail: string | null;
    regular_price: number | string | null;
    sale_price: number | string | null;
    total_stock: number;
    total_reserved_stock: number;
    variants_count: number;
    created_at: string | null;
    available_stock: number;
};
export const statuses = {
    published: 'Publish',
    draft: 'Draft',
    archived: 'Archive',
} as const;
export const flags = {
    is_featured: 'Featured',
    is_new_arrival: 'New arrival',
    is_best_seller: 'Best seller',
} as const;
export function Actions({
    product,
}: {
    product: Pick<Product, 'id' | 'status'>;
}) {
    return (
        <div className="flex flex-wrap gap-2">
            <Link href={edit(product.id)} className="ka-btn">
                Edit
            </Link>
            {product.status !== 'published' && (
                <button
                    className="ka-btn"
                    onClick={() =>
                        router.post(
                            publish.url(product.id),
                            {},
                            { preserveScroll: true },
                        )
                    }
                >
                    Publish
                </button>
            )}
            {product.status !== 'archived' && (
                <button
                    className="ka-btn"
                    onClick={() => {
                        if (window.confirm('Archive this product?')) {
                            router.post(
                                archive.url(product.id),
                                {},
                                { preserveScroll: true },
                            );
                        }
                    }}
                >
                    Archive
                </button>
            )}
        </div>
    );
}
