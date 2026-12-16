import { Head, useForm } from '@inertiajs/react';
import { ImageOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import CatalogList from '@/components/admin/products/catalog-list';
import type { CatalogPage } from '@/components/admin/products/catalog-list';
import { Modal, money, SearchBox } from '@/components/admin/shared';
import { destroy, index, store, update } from '@/routes/admin/flash-sales';

type Product = {
    id: number;
    name: string;
    sku: string | null;
    image: string | null;
};
type Sale = Product & {
    price: number | null;
    created_at: string | null;
};
type Action = { mode: 'Add' } | { mode: 'Edit' | 'Remove'; row: Sale };
type Props = {
    flashSales: Sale[];
    pagination: Omit<CatalogPage<Sale>, 'data'>;
    filters: Record<string, string>;
    products: Product[];
};
const columns = [
    ['Product', 'name'],
    ['SKU', 'sku'],
    ['Price', 'catalog_price'],
    ['Added', 'created_at'],
] as const;

function ProductInfo({
    product,
    showSku = false,
}: {
    product: Product;
    showSku?: boolean;
}) {
    return (
        <span className="flex min-w-0 items-center gap-3 font-medium">
            {product.image ? (
                <img
                    src={product.image}
                    alt=""
                    loading="lazy"
                    className="size-11 shrink-0 rounded-xl bg-muted object-cover"
                />
            ) : (
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                    <ImageOff size={16} aria-label="No product image" />
                </span>
            )}
            <span className="min-w-0 break-words">
                {product.name}
                {showSku && product.sku && (
                    <span className="block text-xs font-normal text-muted-foreground">
                        {product.sku}
                    </span>
                )}
            </span>
        </span>
    );
}

function SaleModal({
    action,
    products,
    close,
}: {
    action: Action;
    products: Product[];
    close: () => void;
}) {
    const [search, setSearch] = useState('');
    const form = useForm({ product_ids: [] as number[] });
    const ids = form.data.product_ids;
    const removing = action.mode === 'Remove';
    const adding = action.mode === 'Add';
    const query = search.trim().toLowerCase();
    const options = products.filter((p) =>
        [p.name, p.sku].some((value) => value?.toLowerCase().includes(query)),
    );

    function selectProduct(id: number, checked: boolean) {
        const next = adding ? [...ids, id] : [id];
        form.setData(
            'product_ids',
            checked ? next : ids.filter((value) => value !== id),
        );
    }

    return (
        <Modal
            title={action.mode + ' Flash Sale Product' + (adding ? 's' : '')}
            close={() => {
                if (!form.processing) {
                    close();
                }
            }}
        >
            <form
                className="grid min-w-0 gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    const visit = {
                        preserveScroll: true,
                        onSuccess: () => {
                            close();
                            toast.success(
                                removing
                                    ? 'Product removed from Flash Sale'
                                    : adding
                                      ? 'Products added to Flash Sale'
                                      : 'Flash Sale updated',
                            );
                        },
                    };

                    if (action.mode === 'Remove') {
                        form.transform(() => ({}));
                        form.delete(destroy.url(action.row.id), visit);
                    } else if (action.mode === 'Edit') {
                        form.transform(() => ({ product_id: ids[0] }));
                        form.put(update.url(action.row.id), visit);
                    } else {
                        form.post(store.url(), visit);
                    }
                }}
            >
                {action.mode !== 'Add' && (
                    <ProductInfo product={action.row} showSku />
                )}
                {removing ? (
                    <p>
                        Remove this product from Flash Sale? It will stay in the
                        catalog.
                    </p>
                ) : (
                    <>
                        <SearchBox
                            wide
                            value={search}
                            set={setSearch}
                            placeholder="Search by name or SKU"
                        />
                        <fieldset className="grid min-w-0 gap-2">
                            <legend className="mb-2 font-medium">
                                {adding
                                    ? 'Select products (' +
                                      ids.length +
                                      ' selected)'
                                    : 'Select a replacement'}
                            </legend>
                            <div className="grid max-h-[38dvh] gap-1 overflow-y-auto">
                                {options.map((product) => {
                                    const checked = ids.includes(product.id);

                                    return (
                                        <label
                                            key={product.id}
                                            className="flex cursor-pointer items-center gap-3 rounded-xl p-2 hover:bg-muted has-checked:bg-muted"
                                        >
                                            <input
                                                type={
                                                    adding
                                                        ? 'checkbox'
                                                        : 'radio'
                                                }
                                                name="selection"
                                                value={product.id}
                                                checked={checked}
                                                onChange={(e) =>
                                                    selectProduct(
                                                        product.id,
                                                        e.target.checked,
                                                    )
                                                }
                                            />
                                            <ProductInfo
                                                product={product}
                                                showSku
                                            />
                                        </label>
                                    );
                                })}
                                {!options.length && (
                                    <p className="py-4 text-sm text-muted-foreground">
                                        {products.length
                                            ? 'No matching products.'
                                            : 'No eligible products available. Publish a product with an active, priced variant first.'}
                                    </p>
                                )}
                            </div>
                        </fieldset>
                    </>
                )}
                {Object.entries(form.errors).map(([key, error]) => (
                    <p
                        role="alert"
                        key={key}
                        className="text-sm text-destructive"
                    >
                        {error}
                    </p>
                ))}
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        className="ka-btn"
                        disabled={form.processing}
                        onClick={close}
                    >
                        Cancel
                    </button>
                    <button
                        disabled={form.processing || (!removing && !ids.length)}
                        className={
                            removing
                                ? 'ka-btn text-destructive'
                                : 'ka-btn primary'
                        }
                    >
                        {removing
                            ? 'Remove'
                            : adding
                              ? 'Add Products'
                              : 'Save Changes'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default function FlashSales({
    flashSales,
    pagination,
    filters,
    products,
}: Props) {
    const [action, open] = useState<Action | null>(null);

    return (
        <>
            <Head title="Flash Sale" />
            <div className="ka-title">
                <h1 className="font-semibold">Flash Sale</h1>
                <button
                    className="ka-btn primary"
                    onClick={() => open({ mode: 'Add' })}
                >
                    <Plus size={16} /> Add Products
                </button>
            </div>
            <CatalogList
                label="Flash Sales"
                url={index.url()}
                page={{ ...pagination, data: flashSales }}
                filters={filters}
                columns={columns}
            >
                {flashSales.map((row) => {
                    return (
                        <tr key={row.id}>
                            <td className="py-3! pl-6!">
                                <ProductInfo product={row} />
                            </td>
                            <td>{row.sku || '—'}</td>
                            <td>
                                {row.price === null ? '—' : money(row.price)}
                            </td>
                            <td>
                                {row.created_at
                                    ? new Date(
                                          row.created_at,
                                      ).toLocaleDateString('en-GB', {
                                          day: 'numeric',
                                          month: 'short',
                                          year: 'numeric',
                                      })
                                    : '—'}
                            </td>
                            <td className="pr-6! text-right">
                                <button
                                    className="ka-icon"
                                    aria-label={'Edit ' + row.name}
                                    title="Edit"
                                    onClick={() => open({ mode: 'Edit', row })}
                                >
                                    <Pencil size={16} />
                                </button>
                                <button
                                    className="ka-icon text-destructive"
                                    aria-label={'Remove ' + row.name}
                                    title="Remove"
                                    onClick={() =>
                                        open({ mode: 'Remove', row })
                                    }
                                >
                                    <Trash2 size={16} />
                                </button>
                            </td>
                        </tr>
                    );
                })}
            </CatalogList>
            {action && (
                <SaleModal
                    action={action}
                    products={products}
                    close={() => open(null)}
                />
            )}
        </>
    );
}
