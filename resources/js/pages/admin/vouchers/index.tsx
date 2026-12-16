import { Form, Head } from '@inertiajs/react';
import { Pencil, Plus, TicketPercent, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import CatalogList, {
    ActiveBadge,
} from '@/components/admin/products/catalog-list';
import type { CatalogPage } from '@/components/admin/products/catalog-list';
import { Field, Menu, Modal, money } from '@/components/admin/shared';
import { destroy, index, store, update } from '@/routes/admin/vouchers';

type Voucher = {
    id: number;
    name: string;
    code: string;
    description: string | null;
    discount_type: 'fixed' | 'percentage';
    discount_value: string;
    max_discount: string | null;
    min_order_amount: string | null;
    usage_limit: number | null;
    used_count: number;
    paid_orders_count: number;
    is_active: boolean;
    created_at: string | null;
};
type Props = {
    vouchers: CatalogPage<Voucher>;
    filters: Record<string, string>;
    stats: Record<
        | 'total'
        | 'active'
        | 'fixed_count'
        | 'fixed_active'
        | 'uses'
        | 'redeemed',
        number
    >;
};
type Action = { mode: 'Create' } | { mode: 'Edit' | 'Delete'; row: Voucher };
const columns = [
    ['Voucher', 'name'],
    ['Code', 'code'],
    ['Type', 'type'],
    ['Discount', 'discount'],
    ['Min. Order', 'minimum'],
    ['Usage', 'usage'],
    ['Status', 'status'],
    ['Created', 'created'],
] as const;

function VoucherModal({
    action,
    close,
}: {
    action: Action;
    close: () => void;
}) {
    const row = action.mode === 'Create' ? null : action.row;
    const [percentage, setPercentage] = useState(
        row?.discount_type === 'percentage',
    );
    const deleting = action.mode === 'Delete';
    const route =
        action.mode === 'Delete'
            ? destroy(action.row.id)
            : row
              ? update(row.id)
              : store();

    return (
        <Modal title={action.mode + ' Voucher'} close={close}>
            <Form
                action={route}
                options={{ preserveState: 'errors' }}
                onSuccess={() =>
                    toast.success(
                        deleting
                            ? 'Voucher deleted'
                            : row
                              ? 'Voucher updated'
                              : 'Voucher created',
                    )
                }
                className="grid gap-4"
            >
                {({ errors, processing }) => (
                    <>
                        {deleting ? (
                            <p className="break-words">
                                Delete <strong>{row?.code}</strong>? Customers
                                will no longer be able to use this voucher.
                            </p>
                        ) : (
                            <>
                                <Field label="Voucher name" error={errors.name}>
                                    <input
                                        className="ka-input"
                                        name="name"
                                        required
                                        maxLength={150}
                                        defaultValue={row?.name}
                                    />
                                </Field>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Code" error={errors.code}>
                                        <input
                                            className="ka-input uppercase"
                                            name="code"
                                            required
                                            maxLength={50}
                                            defaultValue={row?.code}
                                        />
                                    </Field>
                                    <Field
                                        label="Status"
                                        error={errors.is_active}
                                    >
                                        <select
                                            className="ka-input"
                                            name="is_active"
                                            defaultValue={
                                                row?.is_active === false
                                                    ? '0'
                                                    : '1'
                                            }
                                        >
                                            <option value="1">Active</option>
                                            <option value="0">Inactive</option>
                                        </select>
                                    </Field>
                                    <Field
                                        label="Discount type"
                                        error={errors.discount_type}
                                    >
                                        <select
                                            className="ka-input"
                                            name="discount_type"
                                            defaultValue={row?.discount_type}
                                            onChange={(e) =>
                                                setPercentage(
                                                    e.target.value ===
                                                        'percentage',
                                                )
                                            }
                                        >
                                            <option value="fixed">Fixed</option>
                                            <option value="percentage">
                                                Percentage
                                            </option>
                                        </select>
                                    </Field>
                                    <Field
                                        label={
                                            percentage
                                                ? 'Discount (%)'
                                                : 'Discount (IDR)'
                                        }
                                        error={errors.discount_value}
                                    >
                                        <input
                                            className="ka-input"
                                            name="discount_value"
                                            type="number"
                                            required
                                            min="0"
                                            max={
                                                percentage
                                                    ? 100
                                                    : 9999999999999.99
                                            }
                                            step="0.01"
                                            defaultValue={row?.discount_value}
                                        />
                                    </Field>
                                    {(
                                        [
                                            [
                                                'max_discount',
                                                'Max. discount (IDR)',
                                            ],
                                            [
                                                'min_order_amount',
                                                'Min. order (IDR)',
                                            ],
                                            ['usage_limit', 'Usage limit'],
                                        ] as const
                                    ).map(([key, label]) => (
                                        <Field
                                            key={key}
                                            label={label}
                                            error={errors[key]}
                                        >
                                            <input
                                                className="ka-input"
                                                name={key}
                                                type="number"
                                                min={
                                                    key === 'usage_limit'
                                                        ? 1
                                                        : 0
                                                }
                                                step={
                                                    key === 'usage_limit'
                                                        ? 1
                                                        : 0.01
                                                }
                                                placeholder={
                                                    key === 'min_order_amount'
                                                        ? 'No minimum'
                                                        : 'Unlimited'
                                                }
                                                defaultValue={row?.[key] ?? ''}
                                            />
                                        </Field>
                                    ))}
                                </div>
                                <Field
                                    label="Description (optional)"
                                    error={errors.description}
                                >
                                    <textarea
                                        className="ka-input h-20! py-2!"
                                        name="description"
                                        maxLength={2000}
                                        defaultValue={row?.description ?? ''}
                                    />
                                </Field>
                            </>
                        )}
                        <div className="flex flex-wrap justify-end gap-2">
                            <button
                                type="button"
                                className="ka-btn"
                                disabled={processing}
                                onClick={close}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="ka-btn primary"
                                disabled={processing}
                            >
                                {deleting
                                    ? 'Delete Voucher'
                                    : row
                                      ? 'Save Changes'
                                      : 'Create Voucher'}
                            </button>
                        </div>
                    </>
                )}
            </Form>
        </Modal>
    );
}

export default function Vouchers({ vouchers, filters, stats }: Props) {
    const [action, setAction] = useState<Action | null>(null);

    return (
        <>
            <Head title="Vouchers" />
            <div className="ka-title">
                <h1 className="font-semibold">Vouchers</h1>
                <button
                    className="ka-btn primary"
                    onClick={() => setAction({ mode: 'Create' })}
                >
                    <Plus />
                    Create Voucher
                </button>
            </div>
            <CatalogList
                label="Vouchers"
                url={index.url()}
                page={vouchers}
                filters={filters}
                columns={columns}
                cards={[
                    [
                        'Total Vouchers',
                        stats.total,
                        stats.active,
                        'Active vouchers',
                    ],
                    [
                        'Fixed Discounts',
                        stats.fixed_count,
                        stats.fixed_active,
                        'Active fixed vouchers',
                    ],
                    [
                        'Percentage Discounts',
                        stats.total - stats.fixed_count,
                        stats.active - stats.fixed_active,
                        'Active percentage vouchers',
                    ],
                    [
                        'Total Usage',
                        stats.uses,
                        stats.redeemed,
                        'Vouchers used',
                    ],
                ]}
            >
                {vouchers.data.map((row) => (
                    <tr key={row.id}>
                        <td className="py-3! pl-6!">
                            <button
                                className="flex items-center gap-3 font-medium"
                                onClick={() => setAction({ mode: 'Edit', row })}
                            >
                                <span className="grid size-12 place-items-center rounded-xl bg-muted text-muted-foreground">
                                    <TicketPercent size={20} />
                                </span>
                                {row.name}
                            </button>
                        </td>
                        <td>{row.code}</td>
                        <td>
                            {row.discount_type === 'fixed'
                                ? 'Fixed'
                                : 'Percentage'}
                        </td>
                        <td>
                            {row.discount_type === 'fixed'
                                ? money(row.discount_value)
                                : Number(row.discount_value) + '%'}
                            {row.max_discount !== null && (
                                <span className="block text-xs text-muted-foreground">
                                    Max. {money(row.max_discount)}
                                </span>
                            )}
                        </td>
                        <td>{money(row.min_order_amount)}</td>
                        <td>
                            {row.used_count} / {row.usage_limit ?? 'Unlimited'}
                            <span className="block text-xs text-muted-foreground">
                                {row.paid_orders_count} paid
                            </span>
                        </td>
                        <td>
                            <ActiveBadge active={row.is_active} />
                        </td>
                        <td>{row.created_at ?? '—'}</td>
                        <td className="pr-6! text-right">
                            <Menu label={'Actions for ' + row.code}>
                                <button
                                    onClick={() =>
                                        setAction({ mode: 'Edit', row })
                                    }
                                >
                                    <Pencil />
                                    Edit
                                </button>
                                <button
                                    onClick={() =>
                                        setAction({ mode: 'Delete', row })
                                    }
                                >
                                    <Trash2 />
                                    Delete
                                </button>
                            </Menu>
                        </td>
                    </tr>
                ))}
            </CatalogList>
            {action && (
                <VoucherModal action={action} close={() => setAction(null)} />
            )}
        </>
    );
}
