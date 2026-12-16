import { Head, Link } from '@inertiajs/react';
import { Ellipsis, Package } from 'lucide-react';
import CatalogList, {
    ActiveBadge,
} from '@/components/admin/products/catalog-list';
import type { CatalogPage } from '@/components/admin/products/catalog-list';
import type { Variant } from '@/components/admin/products/product';
import { money } from '@/components/admin/shared';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { index } from '@/routes/admin/product-variants';
import { edit, index as products, show } from '@/routes/admin/products';

const columns = [
    ['Product', 'product'],
    ['SKU', 'sku'],
    ['Capacity', 'capacity'],
    ['Color', 'color'],
    ['Stock', 'stock'],
    ['Price', 'price'],
    ['Status', 'status'],
    ['Created', 'created'],
] as const;

type VariantRow = Pick<
    Variant,
    | 'sku'
    | 'size'
    | 'color_name'
    | 'color_hex'
    | 'stock'
    | 'image_url'
    | 'is_active'
> & {
    id: number;
    product_id: number;
    product: string;
    price: number | null;
    created_at: string | null;
};

type Props = {
    variants: CatalogPage<VariantRow>;
    filters: Record<string, string>;
    stats: Record<
        | 'total'
        | 'products'
        | 'active'
        | 'stock'
        | 'reserved'
        | 'reserved_variants'
        | 'available'
        | 'low_stock',
        number
    >;
};

export default function ProductVariants({ variants, filters, stats }: Props) {
    return (
        <>
            <Head title="Product Variants" />
            <div className="ka-title">
                <h1 className="font-semibold">Product Variants</h1>
                <Link href={products()} className="ka-btn primary">
                    <Package /> Products
                </Link>
            </div>
            <CatalogList
                label="Variants"
                url={index.url()}
                page={variants}
                filters={filters}
                columns={columns}
                cards={[
                    [
                        'Total Variants',
                        stats.total,
                        stats.active,
                        'Active variants',
                    ],
                    ['Stock Items', stats.stock, stats.products, 'Products'],
                    [
                        'Reserved Stock',
                        stats.reserved,
                        stats.reserved_variants,
                        'Variants with reservations',
                    ],
                    [
                        'Available Stock',
                        stats.available,
                        stats.low_stock,
                        'Low stock variants',
                    ],
                ]}
            >
                {variants.data.map((v) => {
                    const anchor = '#variant-' + v.id;
                    const detail = show.url(v.product_id) + anchor;

                    return (
                        <tr key={v.id}>
                            <td className="py-3! pl-6!">
                                <Link
                                    className="flex items-center gap-3 font-medium"
                                    href={detail}
                                >
                                    {v.image_url && (
                                        <img
                                            className="size-12 rounded-xl object-cover"
                                            src={v.image_url}
                                            alt=""
                                        />
                                    )}
                                    {v.product}
                                </Link>
                            </td>
                            <td>{v.sku}</td>
                            <td>
                                {v.size && /^\d+$/.test(v.size)
                                    ? v.size + ' mL'
                                    : v.size || '—'}
                            </td>
                            <td>{v.color_name || v.color_hex || '—'}</td>
                            <td>{v.stock}</td>
                            <td>{v.price === null ? '—' : money(v.price)}</td>
                            <td>
                                <ActiveBadge active={v.is_active} />
                            </td>
                            <td>{v.created_at ?? '—'}</td>
                            <td className="pr-6! text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        aria-label={'Actions for ' + v.sku}
                                        className="inline-grid size-8 place-items-center"
                                    >
                                        <Ellipsis size={16} />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href={
                                                    edit.url(v.product_id) +
                                                    anchor
                                                }
                                            >
                                                Edit
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <Link href={detail}>Detail</Link>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </td>
                        </tr>
                    );
                })}
            </CatalogList>
        </>
    );
}
