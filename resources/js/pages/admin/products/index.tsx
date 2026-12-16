import { Head, Link, router } from '@inertiajs/react';
import {
    Archive,
    Ellipsis,
    Eye,
    Pencil,
    Plus,
    Send,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import CatalogList from '@/components/admin/products/catalog-list';
import type { CatalogPage } from '@/components/admin/products/catalog-list';
import { statuses } from '@/components/admin/products/product';
import type { Row } from '@/components/admin/products/product';
import { Modal, money } from '@/components/admin/shared';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { detail } from '@/routes';
import { bulk, create, edit, index, show } from '@/routes/admin/products';

const productDetail = (product: Row) =>
    product.status === 'published'
        ? detail.url({ query: { product: product.slug } })
        : show.url(product.id);

const columns = [
    ['Product', 'product'],
    ['SKU', 'sku'],
    ['Stock', 'stock'],
    ['Category', 'category'],
    ['Price', 'price'],
    ['Status', 'status'],
    ['Created', 'created'],
] as const;
type Props = {
    products: CatalogPage<Row>;
    filters: Record<string, string>;
    stats: Record<
        | 'total'
        | 'published'
        | 'variants'
        | 'active'
        | 'stock'
        | 'reserved'
        | 'sales'
        | 'paidOrders',
        number
    >;
};
const badgeColors = {
    published: 'bg-green-100 text-green-800',
    draft: 'bg-amber-100 text-amber-900',
    archived: 'bg-slate-200 text-slate-800',
};
const actions = {
    archive: {
        icon: Archive,
        skipStatus: 'archived',
        label: 'Archive',
        message: 'Archived products will no longer appear in the store.',
    },
    publish: {
        icon: Send,
        skipStatus: 'published',
        label: 'Publish',
        message: 'Selected products will be visible in the store.',
    },
    delete: {
        icon: Trash2,
        skipStatus: null,
        label: 'Delete',
        message:
            'Products with orders or reserved stock will be archived instead.',
    },
};

export default function Products({ products, filters, stats }: Props) {
    const { data: visible, current_page: active } = products;
    const [selected, select] = useState<number[]>([]);
    const [pending, confirmAction] = useState<{
        action: keyof typeof actions;
        ids: number[];
    } | null>(null);
    const [busy, setBusy] = useState(false);
    const cards = [
        ['Total Product', stats.total, stats.published, 'Published'],
        [
            'Total Product Variant',
            stats.variants,
            stats.active,
            'Active variants',
        ],
        ['Stock Items', stats.stock, stats.reserved, 'Reserved'],
        ['Item Sales', stats.sales, stats.paidOrders, 'Paid orders'],
    ] as const;

    function submit() {
        if (!pending || busy) {
            return;
        }

        setBusy(true);
        router.post(bulk.url(), pending, {
            preserveScroll: true,
            onSuccess: (page) => {
                if (typeof page.props.message === 'string') {
                    toast(page.props.message);
                }

                if (
                    active > 1 &&
                    (page.props.products as Props['products']).data.length === 0
                ) {
                    router.get(
                        index.url(),
                        {
                            ...filters,
                            page: active - 1,
                            per_page: products.per_page,
                        },
                        { preserveScroll: true, replace: true },
                    );
                }

                select([]);
            },
            onError: (errors) => toast.error(Object.values(errors).join(' ')),
            onFinish: () => {
                setBusy(false);
                confirmAction(null);
            },
        });
    }

    return (
        <>
            <Head title="Products" />
            <div className="ka-title">
                <h1 className="font-semibold">Products</h1>
                <Link href={create()} className="ka-btn primary">
                    <Plus size={15} />
                    Add Product
                </Link>
            </div>
            <CatalogList
                label="Products"
                url={index.url()}
                page={products}
                filters={filters}
                cards={cards}
                columns={columns}
                clearSelection={() => select([])}
                controls={
                    selected.length > 0 &&
                    (['publish', 'archive', 'delete'] as const).map(
                        (action) => {
                            const { icon: Icon, label } = actions[action];
                            const ids = visible
                                .filter(
                                    (p) =>
                                        selected.includes(p.id) &&
                                        p.status !== actions[action].skipStatus,
                                )
                                .map((p) => p.id);

                            return (
                                <button
                                    key={action}
                                    className={
                                        action === 'delete'
                                            ? 'ka-btn text-destructive'
                                            : 'ka-btn'
                                    }
                                    disabled={!ids.length}
                                    title={label}
                                    onClick={() =>
                                        confirmAction({ action, ids })
                                    }
                                >
                                    <Icon />
                                    <span className="max-md:sr-only">
                                        {label}
                                    </span>
                                </button>
                            );
                        },
                    )
                }
                selection={
                    <th className="w-14 pl-6!">
                        <input
                            aria-label="Select all visible products"
                            type="checkbox"
                            checked={
                                visible.length > 0 &&
                                selected.length === visible.length
                            }
                            ref={(el) => {
                                if (el) {
                                    el.indeterminate =
                                        selected.length > 0 &&
                                        selected.length < visible.length;
                                }
                            }}
                            onChange={(e) =>
                                select(
                                    e.target.checked
                                        ? visible.map((p) => p.id)
                                        : [],
                                )
                            }
                        />
                    </th>
                }
            >
                {visible.map((p) => (
                    <tr key={p.id}>
                        <td className="pl-6!">
                            <input
                                type="checkbox"
                                aria-label={'Select ' + p.name}
                                checked={selected.includes(p.id)}
                                onChange={(e) =>
                                    select(
                                        e.target.checked
                                            ? [...selected, p.id]
                                            : selected.filter(
                                                  (id) => id !== p.id,
                                              ),
                                    )
                                }
                            />
                        </td>
                        <td className="py-3!">
                            <Link
                                className="flex items-center gap-3 font-medium"
                                href={productDetail(p)}
                            >
                                {p.thumbnail && (
                                    <img
                                        src={p.thumbnail}
                                        alt=""
                                        className="size-12 rounded-xl object-cover"
                                    />
                                )}
                                {p.name}
                            </Link>
                        </td>
                        <td>{p.sku ?? '—'}</td>
                        <td>{p.available_stock}</td>
                        <td>{p.category ?? '—'}</td>
                        <td>
                            {p.regular_price === null
                                ? '—'
                                : money(p.sale_price ?? p.regular_price)}
                        </td>
                        <td>
                            <span
                                className={
                                    'inline-block rounded-full px-2 py-0.5 text-xs font-medium ' +
                                    badgeColors[p.status]
                                }
                            >
                                {statuses[p.status]}
                            </span>
                        </td>
                        <td>{p.created_at ?? '—'}</td>
                        <td className="pr-6! text-right">
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    aria-label={'Actions for ' + p.name}
                                    className="inline-grid size-8 place-items-center"
                                >
                                    <Ellipsis size={16} />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem asChild>
                                        <Link href={edit(p.id)}>
                                            <Pencil />
                                            Edit
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href={productDetail(p)}>
                                            <Eye />
                                            Detail
                                        </Link>
                                    </DropdownMenuItem>
                                    {(
                                        [
                                            p.status === 'archived'
                                                ? 'publish'
                                                : 'archive',
                                            'delete',
                                        ] as const
                                    ).map((action) => {
                                        const { icon: Icon, label } =
                                            actions[action];

                                        return (
                                            <DropdownMenuItem
                                                key={action}
                                                className={
                                                    action === 'delete'
                                                        ? 'text-destructive'
                                                        : undefined
                                                }
                                                onSelect={() =>
                                                    confirmAction({
                                                        action,
                                                        ids: [p.id],
                                                    })
                                                }
                                            >
                                                <Icon />
                                                {label}
                                            </DropdownMenuItem>
                                        );
                                    })}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </td>
                    </tr>
                ))}
            </CatalogList>
            {pending && (
                <Modal
                    title={
                        actions[pending.action].label +
                        (pending.ids.length === 1 ? ' product?' : ' products?')
                    }
                    close={() => {
                        if (!busy) {
                            confirmAction(null);
                        }
                    }}
                >
                    <p>
                        {pending.ids.length}{' '}
                        {pending.ids.length === 1 ? 'product' : 'products'}{' '}
                        selected. {actions[pending.action].message}
                    </p>
                    <div className="flex justify-end gap-2">
                        <button
                            className="ka-btn"
                            disabled={busy}
                            onClick={() => confirmAction(null)}
                        >
                            Cancel
                        </button>
                        <button
                            className="ka-btn primary"
                            disabled={busy}
                            onClick={submit}
                        >
                            {actions[pending.action].label}
                        </button>
                    </div>
                </Modal>
            )}
        </>
    );
}
