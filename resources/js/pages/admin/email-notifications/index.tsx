import { Head, router, useForm } from '@inertiajs/react';
import { Mail, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import CatalogList from '@/components/admin/products/catalog-list';
import type { CatalogPage } from '@/components/admin/products/catalog-list';
import { Modal } from '@/components/admin/shared';
import {
    destroy,
    index,
    store,
    update,
} from '@/routes/admin/email-notifications';

type Recipient = {
    id: number;
    email: string;
    is_active: boolean;
    created_at: string | null;
    updated_at: string | null;
};
type Props = {
    recipients: CatalogPage<Recipient>;
    filters: Record<string, string>;
    recipient?: Recipient;
};
type Action = { mode: 'Add' } | { mode: 'Edit' | 'Delete'; row: Recipient };
const columns = [
    ['Email', 'email'],
    ['Status', 'is_active'],
    ['Created', 'created_at'],
    ['Updated', 'updated_at'],
] as const;
const date = (value: string | null) =>
    value
        ? new Date(value).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : '—';

function RecipientModal({
    action,
    close,
}: {
    action: Action;
    close: () => void;
}) {
    const row = action.mode === 'Add' ? null : action.row;
    const deleting = action.mode === 'Delete';
    const form = useForm({
        email: row?.email ?? '',
        is_active: row?.is_active ?? true,
    });

    return (
        <Modal
            title={action.mode + ' Recipient'}
            close={() => {
                if (!form.processing) {
                    close();
                }
            }}
        >
            <form
                className="grid gap-5"
                onSubmit={(e) => {
                    e.preventDefault();
                    const options = {
                        preserveState: 'errors' as const,
                        onSuccess: () => {
                            toast.success(
                                deleting
                                    ? 'Recipient deleted'
                                    : row
                                      ? 'Recipient updated'
                                      : 'Recipient added',
                            );
                        },
                    };

                    if (action.mode === 'Delete') {
                        form.transform(() => ({}));
                        form.delete(destroy.url(action.row.id), options);
                    } else if (row) {
                        form.put(update.url(row.id), options);
                    } else {
                        form.post(store.url(), options);
                    }
                }}
            >
                {deleting ? (
                    <p className="break-words">
                        Delete <strong>{row?.email}</strong> from paid order
                        notifications? This cannot be undone.
                    </p>
                ) : (
                    <>
                        <label className="grid gap-2 font-medium">
                            Email address
                            <input
                                className="ka-input"
                                autoComplete="off"
                                type="email"
                                maxLength={254}
                                required
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                aria-invalid={!!form.errors.email}
                            />
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) =>
                                    form.setData('is_active', e.target.checked)
                                }
                            />
                            Receive notifications when orders are paid
                        </label>
                    </>
                )}
                {Object.entries(form.errors).map(([key, error]) => (
                    <p role="alert" key={key} className="text-sm text-red-600">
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
                        className={
                            deleting
                                ? 'ka-btn text-destructive'
                                : 'ka-btn primary'
                        }
                        disabled={form.processing}
                    >
                        {deleting
                            ? 'Delete'
                            : row
                              ? 'Save Changes'
                              : 'Add Recipient'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default function EmailNotifications({
    recipients,
    filters,
    recipient,
}: Props) {
    const [action, open] = useState<Action | null>(
        recipient ? { mode: 'Edit', row: recipient } : null,
    );
    function close() {
        open(null);

        if (recipient) {
            router.get(index.url(), {}, { replace: true });
        }
    }

    return (
        <>
            <Head title="Email Notifications" />
            <div className="ka-title">
                <h1 className="font-semibold">Email Notifications</h1>
                <button
                    className="ka-btn primary"
                    onClick={() => open({ mode: 'Add' })}
                >
                    <Plus size={16} />
                    Add Recipient
                </button>
            </div>
            <CatalogList
                label="Recipients"
                url={index.url()}
                page={recipients}
                filters={filters}
                columns={columns}
            >
                {recipients.data.map((r) => (
                    <tr key={r.id}>
                        <td className="py-3! pl-6!">
                            <div className="flex items-center gap-3 font-medium">
                                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
                                    <Mail size={17} />
                                </span>
                                {r.email}
                            </div>
                        </td>
                        <td>
                            <span
                                className={
                                    'rounded-full px-2 py-0.5 text-xs font-medium ' +
                                    (r.is_active
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-muted text-muted-foreground')
                                }
                            >
                                {r.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </td>
                        <td>{date(r.created_at)}</td>
                        <td>{date(r.updated_at)}</td>
                        <td className="pr-6! text-right">
                            <button
                                className="ka-icon"
                                title="Edit"
                                aria-label={'Edit ' + r.email}
                                onClick={() => open({ mode: 'Edit', row: r })}
                            >
                                <Pencil size={16} />
                            </button>
                            <button
                                className="ka-icon text-destructive"
                                title="Delete"
                                aria-label={'Delete ' + r.email}
                                onClick={() => open({ mode: 'Delete', row: r })}
                            >
                                <Trash2 size={16} />
                            </button>
                        </td>
                    </tr>
                ))}
            </CatalogList>
            {action && <RecipientModal action={action} close={close} />}
        </>
    );
}
