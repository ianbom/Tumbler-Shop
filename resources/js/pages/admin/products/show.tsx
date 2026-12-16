import { Head, Link, usePage } from '@inertiajs/react';
import Highlight from '@tiptap/extension-highlight';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useState } from 'react';
import { Actions, flags, statuses } from '@/components/admin/products/product';
import type { Product } from '@/components/admin/products/product';
import { money, title } from '@/components/admin/shared';
import { index } from '@/routes/admin/products';
type Detail = Product & {
    category: string | null;
    orders: {
        id: number;
        order_id: number;
        quantity: number;
        subtotal: string | number;
        created_at: string;
    }[];
    stock_logs: {
        id: number;
        variant: string;
        type: string;
        stock_before: number;
        stock_after: number;
        created_at: string;
    }[];
};
function Description({ html }: { html: string }) {
    const editor = useEditor(
        {
            extensions: [StarterKit, Highlight],
            content: html,
            editable: false,
            immediatelyRender: false,
        },
        [html],
    );

    return (
        <EditorContent
            editor={editor}
            className="product-description text-muted-foreground"
        />
    );
}
export default function ProductDetails({ product: p }: { product: Detail }) {
    const [imageId, setImage] = useState(
        p.images.find((i) => i.is_primary)?.id ?? p.images[0]?.id,
    );
    const selected = p.images.find((i) => i.id === imageId) ?? p.images[0];
    const { errors } = usePage().props;

    return (
        <div className="space-y-6">
            <Head title={p.name} />
            <header className="ka-title">
                <div>
                    <Link className="text-muted-foreground" href={index()}>
                        Products
                    </Link>
                    <h1>{p.name}</h1>
                </div>
                <Actions product={p} />
            </header>
            {Object.keys(errors).length > 0 && (
                <p role="alert" className="text-primary">
                    {Object.values(errors).join(' ')}
                </p>
            )}
            <section className="ka-card grid gap-8 p-6 md:grid-cols-2">
                <div>
                    {selected?.image_url ? (
                        <img
                            className="aspect-square w-full rounded-xl bg-muted object-contain"
                            src={selected.image_url}
                            alt={selected.alt_text ?? p.name}
                        />
                    ) : (
                        <p className="rounded-xl bg-muted p-12 text-center">
                            No product image.
                        </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                        {p.images.map(
                            (i) =>
                                i.image_url && (
                                    <button
                                        key={i.id}
                                        type="button"
                                        className="rounded-lg border p-1 aria-pressed:border-primary"
                                        aria-pressed={selected?.id === i.id}
                                        aria-label={
                                            'View ' +
                                            (i.alt_text ??
                                                'image ' + (i.sort_order + 1))
                                        }
                                        onClick={() => setImage(i.id)}
                                    >
                                        <img
                                            className="size-14 object-contain"
                                            src={i.image_url}
                                            alt=""
                                        />
                                    </button>
                                ),
                        )}
                    </div>
                </div>
                <div className="space-y-5">
                    <Badge value={statuses[p.status]} />
                    <h2 className="text-xl font-semibold">Product details</h2>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2">
                        <dt>Product SKU</dt>
                        <dd>{p.sku ?? '—'}</dd>
                        <dt>Category</dt>
                        <dd>{p.category ?? 'Uncategorized'}</dd>
                        <dt>Slug</dt>
                        <dd className="break-all">{p.slug}</dd>
                    </dl>
                    <div className="flex flex-wrap gap-2">
                        {(Object.keys(flags) as (keyof typeof flags)[])
                            .filter((k) => p[k])
                            .map((k) => (
                                <Badge key={k} value={flags[k]} />
                            ))}
                    </div>
                    {p.description && <Description html={p.description} />}
                </div>
            </section>
            <section className="ka-card overflow-hidden">
                <h2 className="p-6 text-lg font-semibold">Variants</h2>
                <div className="overflow-x-auto">
                    <table className="ka-table">
                        <thead>
                            <tr>
                                {[
                                    'SKU',
                                    'Color',
                                    'Capacity (mL)',
                                    'Regular price',
                                    'Sale price',
                                    'Stock',
                                    'Reserved',
                                    'Available',
                                    'Weight (g)',
                                    'L × W × H (cm)',
                                    'Status',
                                ].map((h) => (
                                    <th key={h}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {p.variants.map((v) => (
                                <tr
                                    key={v.id}
                                    id={'variant-' + v.id}
                                    className="scroll-mt-20 target:bg-muted"
                                >
                                    <td>
                                        <span className="flex items-center gap-2">
                                            {v.image_url && (
                                                <img
                                                    src={v.image_url}
                                                    className="size-9 object-contain"
                                                    alt=""
                                                />
                                            )}
                                            {v.sku}
                                        </span>
                                    </td>
                                    <td>
                                        {v.color_name ?? v.color_hex ?? '—'}
                                    </td>
                                    <td>{v.size ?? '—'}</td>
                                    <td>
                                        {v.regular_price == null
                                            ? '—'
                                            : money(v.regular_price)}
                                    </td>
                                    <td>
                                        {v.sale_price == null
                                            ? '—'
                                            : money(v.sale_price)}
                                    </td>
                                    <td>{v.stock}</td>
                                    <td>{v.reserved_stock}</td>
                                    <td>
                                        {v.is_active
                                            ? Math.max(
                                                  0,
                                                  v.stock - v.reserved_stock,
                                              )
                                            : 0}
                                    </td>
                                    <td>{v.weight ?? '—'}</td>
                                    <td>
                                        {[v.length, v.width, v.height]
                                            .map((x) => x ?? '—')
                                            .join(' × ')}
                                    </td>
                                    <td>
                                        <Badge
                                            value={
                                                v.is_active
                                                    ? 'active'
                                                    : 'inactive'
                                            }
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {!p.variants.length && (
                    <p className="p-6 text-muted-foreground">No variants.</p>
                )}
            </section>
            <div className="grid gap-6 lg:grid-cols-2">
                <section className="ka-card space-y-3 p-6">
                    <h2 className="text-lg font-semibold">
                        Recent order items
                    </h2>
                    {p.orders.map((o) => (
                        <p key={o.id}>
                            Order #{o.order_id} · {o.quantity} units ·{' '}
                            {money(o.subtotal)} · {o.created_at}
                        </p>
                    ))}
                    {!p.orders.length && (
                        <p className="text-muted-foreground">No order items.</p>
                    )}
                </section>
                <section className="ka-card space-y-3 p-6">
                    <h2 className="text-lg font-semibold">
                        Recent stock changes
                    </h2>
                    {p.stock_logs.map((log) => (
                        <p key={log.id}>
                            {log.variant} · {title(log.type)} ·{' '}
                            {log.stock_before} to {log.stock_after} ·{' '}
                            {log.created_at}
                        </p>
                    ))}
                    {!p.stock_logs.length && (
                        <p className="text-muted-foreground">
                            No stock changes.
                        </p>
                    )}
                </section>
            </div>
        </div>
    );
}

function Badge({ value }: { value: string }) {
    return (
        <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium">
            {title(value)}
        </span>
    );
}
