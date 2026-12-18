import { Form, Head } from '@inertiajs/react';
import { Pencil, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import CatalogList, {
    ActiveBadge,
} from '@/components/admin/products/catalog-list';
import type { CatalogPage } from '@/components/admin/products/catalog-list';
import { Field, Modal } from '@/components/admin/shared';
import { index, store, update } from '@/routes/admin/banners';

type Banner = {
    id: number;
    title: string;
    image_desktop_url: string;
    button_url: string | null;
    sort_order: number;
    is_active: boolean;
    created_at: string | null;
};
type Props = {
    banners: CatalogPage<Banner>;
    filters: Record<string, string>;
};

const columns = [
    ['Banner', 'title'],
    ['Button URL', 'button_url'],
    ['Position', 'sort_order'],
    ['Status', 'is_active'],
    ['Created', 'created_at'],
] as const;

function BannerModal({
    row,
    close,
}: {
    row: Banner | null;
    close: () => void;
}) {
    const [preview, setPreview] = useState('');
    useEffect(
        () => () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        },
        [preview],
    );
    const image = preview || row?.image_desktop_url;

    return (
        <Modal title={row ? 'Edit Banner' : 'Create Banner'} close={close}>
            <Form
                action={row ? update.url(row.id) : store.url()}
                method="post"
                options={{ preserveState: 'errors' }}
                onSuccess={() =>
                    toast.success(row ? 'Banner updated' : 'Banner created')
                }
                className="grid min-w-0 gap-4"
            >
                {({ errors, processing }) => (
                    <>
                        {row && (
                            <input type="hidden" name="_method" value="put" />
                        )}
                        <Field label="Title" error={errors.title}>
                            <input
                                className="ka-input"
                                name="title"
                                defaultValue={row?.title}
                                required
                                maxLength={180}
                            />
                        </Field>
                        {image && (
                            <img
                                src={image}
                                className="h-36 w-full rounded-xl bg-muted object-contain"
                                alt="Banner preview"
                            />
                        )}
                        <Field
                            label="Banner image"
                            error={errors.image_desktop}
                        >
                            <input
                                type="file"
                                name="image_desktop"
                                accept="image/jpeg,image/png,image/webp"
                                required={!row}
                                className="w-full text-sm file:mr-3 file:cursor-pointer file:rounded-full file:bg-muted file:px-4 file:py-2"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    setPreview(
                                        file ? URL.createObjectURL(file) : '',
                                    );
                                }}
                            />
                            <span className="text-xs text-muted-foreground">
                                JPG, PNG or WebP up to 4 MB. One image for
                                desktop and mobile.
                            </span>
                        </Field>
                        <Field
                            label="Button URL (optional)"
                            error={errors.button_url}
                        >
                            <input
                                className="ka-input"
                                name="button_url"
                                defaultValue={row?.button_url ?? ''}
                                placeholder="/list"
                                maxLength={2048}
                            />
                        </Field>
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Position" error={errors.sort_order}>
                                <input
                                    type="number"
                                    className="ka-input"
                                    name="sort_order"
                                    min="0"
                                    max="2147483647"
                                    required
                                    defaultValue={row?.sort_order ?? 0}
                                />
                            </Field>
                            <Field label="Status" error={errors.is_active}>
                                <select
                                    className="ka-input"
                                    name="is_active"
                                    defaultValue={
                                        row?.is_active === false ? '0' : '1'
                                    }
                                >
                                    <option value="1">Active</option>
                                    <option value="0">Inactive</option>
                                </select>
                            </Field>
                        </div>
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
                                {row ? 'Save Changes' : 'Create Banner'}
                            </button>
                        </div>
                    </>
                )}
            </Form>
        </Modal>
    );
}

export default function Banners({ banners, filters }: Props) {
    const [editing, edit] = useState<Banner | null | undefined>();

    return (
        <>
            <Head title="Banners" />
            <div className="ka-title">
                <h1 className="font-semibold">Banners</h1>
                <button className="ka-btn primary" onClick={() => edit(null)}>
                    <Plus />
                    Create Banner
                </button>
            </div>
            <CatalogList
                label="Banners"
                url={index.url()}
                page={banners}
                filters={filters}
                columns={columns}
            >
                {banners.data.map((row) => (
                    <tr key={row.id}>
                        <td className="py-3! pl-6!">
                            <button
                                onClick={() => edit(row)}
                                className="flex items-center gap-3 font-medium"
                            >
                                <img
                                    src={row.image_desktop_url}
                                    alt=""
                                    className="h-12 w-20 shrink-0 rounded-xl object-cover"
                                />
                                <span className="max-w-56 truncate">
                                    {row.title}
                                </span>
                            </button>
                        </td>
                        <td
                            className="max-w-56 truncate"
                            title={row.button_url ?? undefined}
                        >
                            {row.button_url || 'Catalog (default)'}
                        </td>
                        <td>{row.sort_order}</td>
                        <td>
                            <ActiveBadge active={row.is_active} />
                        </td>
                        <td>
                            {row.created_at
                                ? new Date(row.created_at).toLocaleDateString(
                                      'en-GB',
                                      {
                                          day: 'numeric',
                                          month: 'short',
                                          year: 'numeric',
                                      },
                                  )
                                : 'â€”'}
                        </td>
                        <td className="pr-6! text-right">
                            <button
                                className="ka-icon"
                                aria-label={'Edit ' + row.title}
                                onClick={() => edit(row)}
                            >
                                <Pencil size={16} />
                            </button>
                        </td>
                    </tr>
                ))}
            </CatalogList>
            {editing !== undefined && (
                <BannerModal row={editing} close={() => edit(undefined)} />
            )}
        </>
    );
}
