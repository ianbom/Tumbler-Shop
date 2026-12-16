import { Head, Link, useForm } from '@inertiajs/react';
import { Folder, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import CatalogList, {
    ActiveBadge,
} from '@/components/admin/products/catalog-list';
import type { CatalogPage } from '@/components/admin/products/catalog-list';
import { Field, Modal } from '@/components/admin/shared';
import { slugify } from '@/lib/slug';
import { index, store, update } from '@/routes/admin/categories';
import { index as products } from '@/routes/admin/products';

const columns = [
    ['Category', 'name'],
    ['Slug', 'slug'],
    ['Products', 'products'],
    ['Position', 'position'],
    ['Status', 'status'],
    ['Created', 'created'],
] as const;

type Category = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    parent: string | null;
    image_url: string | null;
    products_count: number;
    sort_order: number;
    is_active: boolean;
    created_at: string | null;
};
type Props = {
    categories: CatalogPage<Category>;
    filters: Record<string, string>;
};

function CategoryModal({
    category,
    close,
}: {
    category: Category | null;
    close: () => void;
}) {
    const form = useForm({
        _method: category ? 'put' : 'post',
        name: category?.name ?? '',
        slug: category?.slug ?? '',
        description: category?.description ?? '',
        sort_order: String(category?.sort_order ?? 0),
        is_active: category?.is_active ?? true,
        image: null as File | null,
    });
    const { data, setData, errors, processing } = form;
    const [customSlug, setCustomSlug] = useState(!!category);

    return (
        <Modal
            title={category ? 'Edit Category' : 'Create Category'}
            close={() => {
                if (!processing) {
                    close();
                }
            }}
        >
            <form
                className="grid min-w-0 gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(
                        category ? update.url(category.id) : store.url(),
                        {
                            preserveScroll: !!category,
                            onSuccess: () => {
                                close();
                                toast.success(
                                    category
                                        ? 'Category updated'
                                        : 'Category created',
                                );
                            },
                        },
                    );
                }}
            >
                <Field label="Category name" error={errors.name}>
                    <input
                        className="ka-input"
                        required
                        maxLength={150}
                        value={data.name}
                        onChange={(e) => {
                            const name = e.target.value;
                            setData({
                                ...data,
                                name,
                                slug: customSlug ? data.slug : slugify(name),
                            });
                        }}
                    />
                </Field>
                <Field label="Slug" error={errors.slug}>
                    <input
                        className="ka-input"
                        required
                        maxLength={180}
                        value={data.slug}
                        onChange={(e) => {
                            setCustomSlug(true);
                            setData('slug', e.target.value);
                        }}
                    />
                </Field>
                <Field label="Description" error={errors.description}>
                    <textarea
                        className="ka-input h-auto min-h-20 py-2"
                        rows={3}
                        maxLength={2000}
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                    />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Position" error={errors.sort_order}>
                        <input
                            className="ka-input min-w-0"
                            type="number"
                            required
                            min={0}
                            max={2147483647}
                            value={data.sort_order}
                            onChange={(e) =>
                                setData('sort_order', e.target.value)
                            }
                        />
                    </Field>
                    <Field label="Status" error={errors.is_active}>
                        <select
                            className="ka-input"
                            value={data.is_active ? '1' : '0'}
                            onChange={(e) =>
                                setData('is_active', e.target.value === '1')
                            }
                        >
                            <option value="1">Active</option>
                            <option value="0">Inactive</option>
                        </select>
                    </Field>
                </div>
                <Field
                    label="Image (JPG, PNG or WebP, max 2 MB)"
                    error={errors.image}
                >
                    <span className="flex min-w-0 items-center gap-3">
                        {category?.image_url && !data.image && (
                            <img
                                src={category.image_url}
                                alt="Current category"
                                className="size-12 rounded-xl object-cover"
                            />
                        )}
                        <input
                            className="min-w-0 flex-1 text-sm file:mr-2 file:cursor-pointer file:rounded-full file:bg-muted file:px-3 file:py-2"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) =>
                                setData('image', e.target.files?.[0] ?? null)
                            }
                        />
                    </span>
                </Field>
                <div className="flex justify-end gap-2">
                    <button
                        className="ka-btn"
                        type="button"
                        disabled={processing}
                        onClick={close}
                    >
                        Cancel
                    </button>
                    <button className="ka-btn primary" disabled={processing}>
                        {processing
                            ? 'Saving…'
                            : category
                              ? 'Save Changes'
                              : 'Create Category'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default function Categories({ categories, filters }: Props) {
    const [editing, setEditing] = useState<Category | 'create' | null>(null);

    return (
        <>
            <Head title="Categories" />
            <div className="ka-title">
                <h1 className="font-semibold">Categories</h1>
                <button
                    className="ka-btn primary"
                    onClick={() => setEditing('create')}
                >
                    <Plus size={16} /> Create Category
                </button>
            </div>
            <CatalogList
                label="Categories"
                url={index.url()}
                page={categories}
                filters={filters}
                columns={columns}
            >
                {categories.data.map((c) => {
                    const href = products({ query: { category_id: c.id } });

                    return (
                        <tr key={c.id}>
                            <td className="py-3! pl-6!">
                                <Link
                                    href={href}
                                    className="flex items-center gap-3 font-medium"
                                >
                                    {c.image_url ? (
                                        <img
                                            src={c.image_url}
                                            alt=""
                                            className="size-12 rounded-xl object-cover"
                                        />
                                    ) : (
                                        <span className="grid size-12 place-items-center rounded-xl bg-muted text-muted-foreground">
                                            <Folder size={20} />
                                        </span>
                                    )}
                                    <span>
                                        {c.name}
                                        {c.parent && (
                                            <span className="block text-xs font-normal text-muted-foreground">
                                                Parent: {c.parent}
                                            </span>
                                        )}
                                    </span>
                                </Link>
                            </td>
                            <td>{c.slug}</td>
                            <td>{c.products_count}</td>
                            <td>{c.sort_order}</td>
                            <td>
                                <ActiveBadge active={c.is_active} />
                            </td>
                            <td>{c.created_at ?? '—'}</td>
                            <td className="pr-6! text-right">
                                <button
                                    className="ka-icon"
                                    title="Edit"
                                    aria-label={'Edit ' + c.name}
                                    onClick={() => setEditing(c)}
                                >
                                    <Pencil size={16} />
                                </button>
                            </td>
                        </tr>
                    );
                })}
            </CatalogList>
            {editing && (
                <CategoryModal
                    category={editing === 'create' ? null : editing}
                    close={() => setEditing(null)}
                />
            )}
        </>
    );
}
