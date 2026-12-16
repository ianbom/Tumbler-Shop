import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import DescriptionEditor from '@/components/admin/products/description-editor';
import { flags, statuses } from '@/components/admin/products/product';
import type {
    Options,
    Product,
    GalleryImage,
    Variant,
} from '@/components/admin/products/product';
import { Field, title } from '@/components/admin/shared';
import { index, show, store, update } from '@/routes/admin/products';

function Section({
    heading,
    children,
}: {
    heading: string;
    children: ReactNode;
}) {
    return (
        <section className="ka-card space-y-5 p-6">
            <h2 className="text-lg font-semibold">{heading}</h2>
            {children}
        </section>
    );
}
function Preview({
    file,
    url,
    alt,
}: {
    file?: File;
    url?: string | null;
    alt: string;
}) {
    const image = useRef<HTMLImageElement>(null);
    useEffect(() => {
        if (!file || !image.current) {
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        image.current.src = objectUrl;

        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    return file || url ? (
        <img
            ref={image}
            src={file ? undefined : (url ?? undefined)}
            className="size-24 rounded-xl bg-muted object-contain"
            alt={alt}
        />
    ) : null;
}
const variantInputs = [
    ['sku', 'Variant SKU', 'text'],
    ['size', 'Capacity (mL)', 'text'],
    ['color_name', 'Color', 'text'],
    ['color_hex', 'Color hex', 'text'],
    ['regular_price', 'Regular price (IDR)', 'number'],
    ['sale_price', 'Sale price (IDR)', 'number'],
    ['stock', 'Stock', 'number'],
    ['weight', 'Weight (g)', 'number'],
    ['length', 'Length (cm)', 'number'],
    ['width', 'Width (cm)', 'number'],
    ['height', 'Height (cm)', 'number'],
] as const;
type ImageRow = Partial<GalleryImage> & { key: string; file?: File };
type VariantRow = Partial<Variant> & { key: string; file?: File };
export default function ProductForm({
    product,
    options,
}: {
    product: Product | null;
    options: Options;
}) {
    const heading = product ? 'Edit product' : 'Create product';
    const key = useRef(0);
    const [images, setImages] = useState<ImageRow[]>(() =>
        [...(product?.images ?? [])]
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((i) => ({ ...i, key: 'saved' + i.id })),
    );
    const [variants, setVariants] = useState<VariantRow[]>(
        () =>
            product?.variants.map((v) => ({ ...v, key: 'saved' + v.id })) ?? [],
    );
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    function changeImage(key: string, patch: Partial<ImageRow>) {
        setImages((rows) =>
            rows.map((row) => (row.key === key ? { ...row, ...patch } : row)),
        );
    }
    function moveImage(from: number, to: number) {
        setImages((rows) => {
            const next = [...rows];
            next.splice(to, 0, ...next.splice(from, 1));

            return next;
        });
    }
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (processing) {
            return;
        }

        const payload = new FormData(event.currentTarget);

        if (product) {
            payload.set('_method', 'PUT');
        }

        images.forEach((row, i) => {
            const prefix = 'images[' + i + ']';

            if (row.id) {
                payload.set(prefix + '[id]', String(row.id));
            }

            if (row.image_url) {
                payload.set(prefix + '[image_url]', row.image_url);
            }

            if (row.file) {
                payload.set(prefix + '[image]', row.file);
            }

            payload.set(prefix + '[alt_text]', row.alt_text ?? '');
            payload.set(prefix + '[is_primary]', row.is_primary ? '1' : '0');
            payload.set(prefix + '[sort_order]', String(i));
        });
        variants.forEach((row, i) => {
            const prefix = 'variants[' + i + ']';

            if (row.id) {
                payload.set(prefix + '[id]', String(row.id));
                payload.set(prefix + '[original_stock]', String(row.stock));
            }

            if (row.image_url) {
                payload.set(prefix + '[image_url]', row.image_url);
            }

            if (row.file) {
                payload.set(prefix + '[image]', row.file);
            }
        });
        setErrors({});
        setProcessing(true);
        router.post(product ? update.url(product.id) : store.url(), payload, {
            preserveScroll: true,
            onError: setErrors,
            onFinish: () => setProcessing(false),
        });
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Head title={heading} />
            <header className="ka-title">
                <h1 className="font-bold">{heading}</h1>
                <div className="flex gap-2">
                    <Link
                        href={product ? show(product.id) : index()}
                        className="ka-btn"
                    >
                        Cancel
                    </Link>
                    <button className="ka-btn primary" disabled={processing}>
                        {processing ? 'Saving…' : 'Save product'}
                    </button>
                </div>
            </header>
            {Object.keys(errors).length > 0 && (
                <section role="alert" className="ka-card space-y-2 p-5">
                    <h2>Review the highlighted fields</h2>
                    <ul>
                        {Object.entries(errors).map(([field, message]) => (
                            <li key={field}>
                                {field}: {message}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
                <div className="min-w-0 space-y-6">
                    <Section heading="Product information">
                        <div className="grid gap-4 sm:grid-cols-2">
                            {(['name', 'sku'] as const).map((field) => (
                                <Field
                                    key={field}
                                    label={
                                        field === 'sku'
                                            ? 'Product SKU'
                                            : title(field)
                                    }
                                    error={errors[field]}
                                >
                                    <input
                                        className="ka-input"
                                        name={field}
                                        required={field !== 'sku'}
                                        maxLength={field === 'name' ? 200 : 100}
                                        defaultValue={product?.[field] ?? ''}
                                    />
                                </Field>
                            ))}
                            <Field label="Category" error={errors.category_id}>
                                <select
                                    className="ka-input"
                                    name="category_id"
                                    defaultValue={product?.category_id ?? ''}
                                >
                                    <option value="">Uncategorized</option>
                                    {options.categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                        </div>
                        <DescriptionEditor
                            key={product?.id}
                            initial={product?.description ?? ''}
                            disabled={processing}
                        />
                    </Section>
                    <Section heading="Product gallery">
                        <Field label="Add images">
                            <input
                                type="file"
                                className="ka-input"
                                accept="image/*"
                                multiple
                                onChange={(e) => {
                                    const additions = Array.from(
                                        e.target.files ?? [],
                                    ).map((file) => ({
                                        file,
                                        key: 'new' + key.current++,
                                        is_primary: false,
                                    }));
                                    setImages((rows) => [
                                        ...rows,
                                        ...additions.map((row, i) => ({
                                            ...row,
                                            is_primary: !rows.length && i === 0,
                                        })),
                                    ]);
                                    e.target.value = '';
                                }}
                            />
                        </Field>
                        {images.map((row, i) => (
                            <div
                                className="space-y-3 rounded-xl border p-4"
                                key={row.key}
                            >
                                <Preview
                                    url={row.image_url}
                                    file={row.file}
                                    alt={row.alt_text ?? 'Product image'}
                                />
                                <Field
                                    label="Alt text"
                                    error={errors['images.' + i + '.alt_text']}
                                >
                                    <input
                                        className="ka-input"
                                        value={row.alt_text ?? ''}
                                        maxLength={255}
                                        onChange={(e) =>
                                            changeImage(row.key, {
                                                alt_text: e.target.value,
                                            })
                                        }
                                    />
                                </Field>
                                <label className="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        checked={!!row.is_primary}
                                        onChange={() =>
                                            setImages((rows) =>
                                                rows.map((image) => ({
                                                    ...image,
                                                    is_primary:
                                                        image.key === row.key,
                                                })),
                                            )
                                        }
                                    />
                                    Primary image
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        className="ka-btn"
                                        type="button"
                                        disabled={!i}
                                        onClick={() => moveImage(i, i - 1)}
                                    >
                                        Move up
                                    </button>
                                    <button
                                        className="ka-btn"
                                        type="button"
                                        disabled={i === images.length - 1}
                                        onClick={() => moveImage(i, i + 1)}
                                    >
                                        Move down
                                    </button>
                                    <button
                                        className="ka-btn"
                                        type="button"
                                        onClick={() =>
                                            setImages((rows) => {
                                                const rest = rows.filter(
                                                    (image) =>
                                                        image.key !== row.key,
                                                );

                                                return row.is_primary
                                                    ? rest.map(
                                                          (image, index) => ({
                                                              ...image,
                                                              is_primary:
                                                                  index === 0,
                                                          }),
                                                      )
                                                    : rest;
                                            })
                                        }
                                    >
                                        Remove image
                                    </button>
                                </div>
                            </div>
                        ))}
                    </Section>
                    <Section heading="Variants">
                        {variants.map((row, i) => (
                            <fieldset
                                key={row.key}
                                id={row.id ? 'variant-' + row.id : undefined}
                                className="scroll-mt-20 space-y-4 rounded-xl border p-4 target:ring-2 target:ring-ring"
                            >
                                <legend className="px-2 font-medium">
                                    {row.sku ?? 'New variant'}
                                </legend>
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {variantInputs.map(
                                        ([field, label, type]) => (
                                            <Field
                                                key={field}
                                                label={label}
                                                error={
                                                    errors[
                                                        'variants.' +
                                                            i +
                                                            '.' +
                                                            field
                                                    ]
                                                }
                                            >
                                                <input
                                                    className="ka-input"
                                                    name={
                                                        'variants[' +
                                                        i +
                                                        '][' +
                                                        field +
                                                        ']'
                                                    }
                                                    type={type}
                                                    min={
                                                        type === 'number'
                                                            ? 0
                                                            : undefined
                                                    }
                                                    step={
                                                        field.endsWith('price')
                                                            ? '0.01'
                                                            : undefined
                                                    }
                                                    required={field === 'sku'}
                                                    defaultValue={
                                                        row[field] ?? ''
                                                    }
                                                />
                                            </Field>
                                        ),
                                    )}
                                </div>
                                <p>Reserved stock: {row.reserved_stock ?? 0}</p>
                                <Field label="Variant image">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="ka-input"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            setVariants((rows) =>
                                                rows.map((v) =>
                                                    v.key === row.key
                                                        ? { ...v, file }
                                                        : v,
                                                ),
                                            );
                                        }}
                                    />
                                </Field>
                                <Preview
                                    url={row.image_url}
                                    file={row.file}
                                    alt={row.sku ?? 'Variant image'}
                                />
                                <div className="ka-title">
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            name={
                                                'variants[' + i + '][is_active]'
                                            }
                                            value="1"
                                            defaultChecked={
                                                row.is_active ?? true
                                            }
                                        />
                                        Active variant
                                    </label>
                                    <button
                                        type="button"
                                        disabled={!!row.reserved_stock}
                                        className="ka-btn"
                                        onClick={() =>
                                            setVariants((rows) =>
                                                rows.filter(
                                                    (v) => v.key !== row.key,
                                                ),
                                            )
                                        }
                                    >
                                        Remove variant
                                    </button>
                                </div>
                            </fieldset>
                        ))}
                        <button
                            className="ka-btn"
                            type="button"
                            onClick={() =>
                                setVariants([
                                    ...variants,
                                    { key: 'new' + key.current++, stock: 0 },
                                ])
                            }
                        >
                            Add variant
                        </button>
                    </Section>
                </div>
                <Section heading="Publication">
                    <Field label="Status" error={errors.status}>
                        <select
                            className="ka-input"
                            name="status"
                            defaultValue={product?.status ?? 'draft'}
                        >
                            {options.statuses.map((s) => (
                                <option key={s} value={s}>
                                    {statuses[s]}
                                </option>
                            ))}
                        </select>
                    </Field>
                    {(Object.keys(flags) as (keyof typeof flags)[]).map(
                        (flag) => (
                            <label
                                key={flag}
                                className="flex items-center gap-2"
                            >
                                <input
                                    type="checkbox"
                                    name={flag}
                                    value="1"
                                    defaultChecked={product?.[flag] ?? false}
                                />
                                {flags[flag]}
                            </label>
                        ),
                    )}
                </Section>
            </div>
        </form>
    );
}
