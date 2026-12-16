import { Head, router } from '@inertiajs/react';
import { CirclePlus, Upload, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { notify } from '@/components/admin/demo';
import { useProducts } from '@/components/admin/products/catalog';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { index, show } from '@/routes/admin/products';

const input = 'h-9 w-full rounded-full bg-muted px-3';
function Field({ title, children }: { title: string; children: ReactNode }) {
    return (
        <label className="grid min-w-0 gap-1.5">
            <span>{title}</span>
            {children}
        </label>
    );
}
function Box({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="ka-card space-y-4 p-6">
            <h2 className="mb-6 text-base font-medium">{title}</h2>
            {children}
        </section>
    );
}
export default function CreateProduct() {
    const [items, set] = useProducts(),
        [images, addImages] = useState<string[]>([]),
        [variants, setVariants] = useState(2),
        [stock, setStock] = useState(true),
        [dialog, open] = useState(''),
        [entry, change] = useState(''),
        [categories, setCategories] = useState(['Burgers', 'Pizza', 'Salads']),
        [subs, setSubs] = useState(['Standard', 'Special']),
        [category, setCategory] = useState(''),
        [sub, setSub] = useState('');
    function save(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget),
            v = (key: string) => String(form.get(key) || ''),
            id = Math.max(0, ...items.map((p) => p.id)) + 1,
            draft =
                (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                    'value',
                ) === 'draft';
        const name = v('name').trim();

        if (!name) {
            notify('Enter a product name');

            return;
        }

        const base = Number(v('base')),
            discount = Number(v('discount'));

        if (v('discount') && discount > base) {
            notify('Discounted price must be at most the base price');

            return;
        }

        const p = {
            id,
            productName: name,
            price: v('discount') ? discount : base,
            oldPrice: base,
            productImage: images[0] || items[0]?.productImage || '/favicon.svg',
            images,
            category: category || 'Uncategorized',
            subcategory: sub,
            brand: 'Kenkay',
            rating: 0,
            reviews: 0,
            stock: stock ? 1 : 0,
            status: stock ? 'In Stock' : 'Out of Stock',
            publication: draft ? 'Draft' : v('publication') || 'Published',
            taxable: form.has('tax'),
            description: v('description'),
            sku: v('sku'),
            barcode: v('barcode'),
            variants: Array.from({ length: variants }, (_, i) => ({
                option: v('option' + i),
                value: v('value' + i),
                price: v('price' + i),
            })).filter((row) => row.value),
        };
        set((prev) => [p, ...prev]);
        notify(draft ? 'Draft saved' : 'Product published');
        router.visit(draft ? index() : show(id));
    }
    async function upload(files: FileList | null) {
        const all = Array.from(files || []).filter((f) =>
            f.type.startsWith('image/'),
        );
        const urls = await Promise.all(
            all.map(
                (f) =>
                    new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(String(reader.result));
                        reader.onerror = reject;
                        reader.readAsDataURL(f);
                    }),
            ),
        );
        addImages((prev) => [...prev, ...urls]);
    }
    function add() {
        const value = entry.trim();

        if (!value) {
            return;
        }

        if (dialog === 'Add media from URL') {
            try {
                if (!['http:', 'https:'].includes(new URL(value).protocol)) {
                    throw Error();
                }
            } catch {
                notify('Enter a valid image URL');

                return;
            }

            addImages((prev) => [...prev, value]);
        } else if (dialog === 'Add category') {
            setCategories((prev) => [...new Set([...prev, value])]);
            setCategory(value);
        } else {
            setSubs((prev) => [...new Set([...prev, value])]);
            setSub(value);
        }

        open('');
        change('');
    }

    return (
        <>
            <Head title="Add Products" />
            <form
                onSubmit={save}
                className="mx-auto grid w-full max-w-[992px] gap-4 lg:mt-6"
            >
                <div className="ka-title max-lg:flex-col max-lg:items-start">
                    <h1 className="font-bold">Add Products</h1>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            className="ka-btn bg-muted!"
                            onClick={() => router.visit(index())}
                        >
                            Discard
                        </button>
                        <button className="ka-btn" value="draft">
                            Save Draft
                        </button>
                        <button className="ka-btn primary" value="publish">
                            Publish
                        </button>
                    </div>
                </div>
                <div className="grid items-start gap-4 lg:grid-cols-3">
                    <div className="grid min-w-0 gap-4 lg:col-span-2">
                        <Box title="Product Details">
                            <Field title="Name">
                                <input name="name" required className={input} />
                            </Field>
                            <div className="grid gap-4 lg:grid-cols-2">
                                {['SKU', 'Barcode'].map((t) => (
                                    <Field key={t} title={t}>
                                        <input
                                            name={t.toLowerCase()}
                                            className={input}
                                        />
                                    </Field>
                                ))}
                            </div>
                            <Field title="Description (Optional)">
                                <textarea
                                    name="description"
                                    className="min-h-16 resize-none rounded-2xl bg-muted p-3"
                                />
                            </Field>
                            <p className="-mt-2 text-muted-foreground">
                                Set a description to the product for better
                                visibility.
                            </p>
                        </Box>
                        <section className="ka-card p-6">
                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="text-base">Images</h2>
                                <button
                                    type="button"
                                    className="h-8 px-3"
                                    onClick={() => open('Add media from URL')}
                                >
                                    Add media from URL
                                </button>
                            </div>
                            {images.length > 0 && (
                                <div className="mb-4 flex flex-wrap gap-2">
                                    {images.map((src, i) => (
                                        <div key={i} className="relative">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    open('Image ' + (i + 1))
                                                }
                                            >
                                                <img
                                                    src={src}
                                                    alt={'Preview ' + (i + 1)}
                                                    className="size-20 rounded-lg object-cover"
                                                />
                                            </button>
                                            <button
                                                type="button"
                                                aria-label="Remove image"
                                                onClick={() =>
                                                    addImages((prev) =>
                                                        prev.filter(
                                                            (_, n) => n !== i,
                                                        ),
                                                    )
                                                }
                                                className="absolute top-0 right-0 rounded-full bg-background"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    void upload(e.dataTransfer.files).catch(
                                        () => notify('Image could not be read'),
                                    );
                                }}
                                className="grid h-40 place-items-center rounded-lg border-2 border-dashed"
                            >
                                <label className="ka-btn cursor-pointer">
                                    <Upload size={16} />
                                    Browse image
                                    <input
                                        className="sr-only"
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={(e) =>
                                            void upload(e.target.files).catch(
                                                () =>
                                                    notify(
                                                        'Image could not be read',
                                                    ),
                                            )
                                        }
                                    />
                                </label>
                            </div>
                        </section>
                        <Box title="Variants">
                            {Array.from({ length: variants }, (_, i) => (
                                <div
                                    key={i}
                                    className="grid gap-4 lg:grid-cols-[.85fr_1fr_1fr]"
                                >
                                    {['Options', 'Value', 'Price'].map((t) => (
                                        <label key={t} className="grid gap-1">
                                            {i === 0 && t}
                                            {t === 'Options' ? (
                                                <select
                                                    aria-label={
                                                        'Option ' + (i + 1)
                                                    }
                                                    name={'option' + i}
                                                    className={input}
                                                >
                                                    <option value="">
                                                        Select a status
                                                    </option>
                                                    <option>Color</option>
                                                    <option>Size</option>
                                                    <option>Material</option>
                                                </select>
                                            ) : (
                                                <input
                                                    aria-label={
                                                        t + ' ' + (i + 1)
                                                    }
                                                    type={
                                                        t === 'Price'
                                                            ? 'number'
                                                            : 'text'
                                                    }
                                                    min="0"
                                                    step="0.01"
                                                    className={input}
                                                    name={t.toLowerCase() + i}
                                                />
                                            )}
                                        </label>
                                    ))}
                                </div>
                            ))}
                            <div className="-mx-6 mt-6 border-t px-6 pt-6 text-center">
                                <button
                                    type="button"
                                    className="inline-flex items-center gap-3 p-2"
                                    onClick={() => setVariants((n) => n + 1)}
                                >
                                    <CirclePlus size={16} />
                                    Add Variant
                                </button>
                            </div>
                        </Box>
                    </div>
                    <div className="grid gap-4">
                        <Box title="Pricing">
                            {[
                                ['Base Price', 'base'],
                                ['Discounted Price', 'discount'],
                            ].map(([t, n]) => (
                                <Field key={n} title={t}>
                                    <input
                                        type="number"
                                        step=".01"
                                        min="0"
                                        name={n}
                                        className={input}
                                    />
                                </Field>
                            ))}
                            <label className="flex gap-2">
                                <input name="tax" type="checkbox" />
                                Charge tax on this product
                            </label>
                            <hr />
                            <button
                                type="button"
                                role="switch"
                                aria-checked={stock}
                                className="flex items-center gap-2"
                                onClick={() => setStock(!stock)}
                            >
                                <span
                                    className={
                                        'flex h-5 w-11 items-center rounded-full p-0.5 ' +
                                        (stock
                                            ? 'justify-end bg-primary'
                                            : 'bg-muted')
                                    }
                                >
                                    <span className="h-4 w-6 rounded-full bg-white shadow" />
                                </span>
                                In stock
                            </button>
                        </Box>
                        <Box title="Status">
                            <select
                                aria-label="Status"
                                name="publication"
                                className="ka-input bg-muted"
                            >
                                <option value="">Select a status</option>
                                <option>Published</option>
                                <option>Draft</option>
                                <option>Archived</option>
                            </select>
                            <p className="text-muted-foreground">
                                Set the product status.
                            </p>
                        </Box>
                        <Box title="Categories">
                            {[false, true].map((isSub) => (
                                <div
                                    key={String(isSub)}
                                    className="flex items-center justify-between gap-2"
                                >
                                    <select
                                        aria-label={
                                            isSub ? 'Sub category' : 'Category'
                                        }
                                        className="ka-input max-w-full bg-muted"
                                        value={isSub ? sub : category}
                                        onChange={(e) =>
                                            (isSub ? setSub : setCategory)(
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="">
                                            Select a{' '}
                                            {isSub
                                                ? 'sub category'
                                                : 'category'}
                                        </option>
                                        {(isSub ? subs : categories).map(
                                            (c) => (
                                                <option key={c}>{c}</option>
                                            ),
                                        )}
                                    </select>
                                    <button
                                        type="button"
                                        className="ka-btn size-9 p-0!"
                                        aria-label={
                                            isSub
                                                ? 'Add sub category'
                                                : 'Add category'
                                        }
                                        onClick={() =>
                                            open(
                                                isSub
                                                    ? 'Add sub category'
                                                    : 'Add category',
                                            )
                                        }
                                    >
                                        <CirclePlus size={16} />
                                    </button>
                                </div>
                            ))}
                        </Box>
                    </div>
                </div>
            </form>
            <Dialog
                open={!!dialog}
                onOpenChange={() => {
                    open('');
                    change('');
                }}
            >
                <DialogContent aria-describedby={undefined} className="ka">
                    <DialogTitle>{dialog}</DialogTitle>
                    {dialog.startsWith('Image ') ? (
                        <img
                            src={images[Number(dialog.slice(6)) - 1]}
                            alt="Preview"
                        />
                    ) : (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                add();
                            }}
                            className="grid gap-4"
                        >
                            <input
                                aria-label={dialog}
                                className="ka-input"
                                value={entry}
                                onChange={(e) => change(e.target.value)}
                                required
                                autoFocus
                            />
                            <button className="ka-btn primary">Add</button>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
