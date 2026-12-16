import { Download, Star } from 'lucide-react';
import { useState } from 'react';
import { exportRows, notify, useDemo } from '@/components/admin/demo';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { products, productStatus } from '@/data/admin/products';

export type Product = (typeof products)[number] & {
    barcode?: string;
    description?: string;
    images?: string[];
    variants?: { option: string; value: string; price: string }[];
    publication?: string;
    taxable?: boolean;
    subcategory?: string;
};
export const useProducts = () => useDemo<Product[]>('products', products);
export const money = (n: number) => '$' + n.toFixed(2);
function downloadProducts(items: Product[]) {
    exportRows('products', [
        ['Product', 'Category', 'Price', 'Stock', 'Status'],
        ...items.map((p) => [
            p.productName,
            p.category,
            p.price,
            p.stock,
            productStatus(p),
        ]),
    ]);
}
export function ExportButton({ items }: { items: Product[] }) {
    return (
        <button className="ka-btn" onClick={() => downloadProducts(items)}>
            <Download size={16} />
            Export
        </button>
    );
}
export function Stars({ value = 5 }: { value?: number }) {
    return (
        <span
            className="inline-flex text-amber-400"
            aria-label={value + ' stars'}
        >
            {[1, 2, 3, 4, 5].map((n) => (
                <Star
                    key={n}
                    size={16}
                    fill="currentColor"
                    className={n > Math.round(value) ? 'text-muted' : ''}
                />
            ))}
        </span>
    );
}
export function Overview({
    product,
    onClose,
}: {
    product: Product | null;
    onClose: () => void;
}) {
    const [, set] = useProducts();
    const [expanded, expand] = useState(false);
    const [editing, edit] = useState(false);
    const [deleting, remove] = useState(false);

    return (
        <Sheet
            open={!!product}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                    expand(false);
                    edit(false);
                    remove(false);
                }
            }}
        >
            <SheetContent
                aria-describedby={undefined}
                className="ka w-full overflow-y-auto p-6 sm:max-w-lg"
            >
                <SheetTitle>Product Overview</SheetTitle>
                {product && (
                    <>
                        <img
                            className="max-h-56 w-full rounded-xl object-cover"
                            src={product.productImage}
                            alt={product.productName}
                        />
                        <h2 className="text-2xl">{product.productName}</h2>
                        <p>
                            Last Updated{' '}
                            <span className="float-right">
                                31 Dec 2025, 10:45 AM
                            </span>
                        </p>
                        <p>
                            Category{' '}
                            <span className="float-right">
                                {product.category}
                            </span>
                        </p>
                        <p>
                            Price{' '}
                            <span className="float-right">
                                {money(product.price)}
                            </span>
                        </p>
                        <hr />
                        <strong>Description</strong>
                        <p>
                            {product.description ||
                                product.productName + ' by ' + product.brand}
                            {expanded && ' · ' + productStatus(product)}
                        </p>
                        <button
                            className="self-start underline"
                            onClick={() => expand(!expanded)}
                        >
                            {expanded ? 'Read Less' : 'Read More'}
                        </button>
                        <strong>Images</strong>
                        <div className="flex gap-2">
                            {(product.images?.length
                                ? product.images
                                : [
                                      product.productImage,
                                      product.productImage,
                                      product.productImage,
                                  ]
                            ).map((s, i) => (
                                <img
                                    key={i}
                                    src={s}
                                    alt=""
                                    className="size-20 rounded-lg object-cover"
                                />
                            ))}
                        </div>
                        <strong>Pricing & Inventory</strong>
                        <p>
                            {money(product.price)} · {product.stock} in stock
                        </p>
                        <strong>Variants</strong>
                        <p>
                            {product.variants?.map((v) => v.value).join(', ') ||
                                'Standard'}
                        </p>
                        <div className="mt-auto flex flex-wrap gap-2">
                            <button
                                className="ka-btn primary"
                                onClick={() => {
                                    edit(!editing);
                                    remove(false);
                                }}
                            >
                                {editing ? 'Cancel' : 'Edit Product'}
                            </button>
                            <button
                                className="ka-btn"
                                onClick={() => {
                                    remove(true);
                                    edit(false);
                                }}
                            >
                                Delete Product
                            </button>
                        </div>
                        {editing && (
                            <form
                                className="grid gap-3"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    const data = new FormData(e.currentTarget);
                                    const stock = Number(data.get('stock')),
                                        price = Number(data.get('price')),
                                        productName = String(
                                            data.get('name'),
                                        ).trim();

                                    if (!productName) {
                                        notify('Enter a product name');

                                        return;
                                    }

                                    set((prev) =>
                                        prev.map((row) =>
                                            row.id === product.id
                                                ? {
                                                      ...row,
                                                      stock,
                                                      price,
                                                      productName,
                                                  }
                                                : row,
                                        ),
                                    );
                                    edit(false);
                                    expand(false);
                                    onClose();
                                    notify('Product updated');
                                }}
                            >
                                <label className="grid gap-1">
                                    Product name
                                    <input
                                        name="name"
                                        className="ka-input"
                                        defaultValue={product.productName}
                                        required
                                    />
                                </label>
                                <label className="grid gap-1">
                                    Price
                                    <input
                                        name="price"
                                        type="number"
                                        min="0"
                                        step=".01"
                                        className="ka-input"
                                        defaultValue={product.price}
                                        required
                                    />
                                </label>
                                <label className="grid gap-1">
                                    Stock
                                    <input
                                        name="stock"
                                        type="number"
                                        min="0"
                                        className="ka-input"
                                        defaultValue={product.stock}
                                        required
                                    />
                                </label>
                                <button className="ka-btn primary">
                                    Save changes
                                </button>
                            </form>
                        )}
                        {deleting && (
                            <div role="alert" className="rounded-xl border p-4">
                                <strong>Delete this product?</strong>
                                <div className="mt-3 flex gap-2">
                                    <button
                                        className="ka-btn"
                                        onClick={() => remove(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        className="ka-btn primary"
                                        onClick={() => {
                                            set((prev) =>
                                                prev.filter(
                                                    (p) => p.id !== product.id,
                                                ),
                                            );
                                            notify('Product deleted');
                                            remove(false);
                                            onClose();
                                        }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
