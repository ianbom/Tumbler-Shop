import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    BadgeCheck,
    MapPin,
    Plus,
    Star,
    Store,
    Truck,
} from 'lucide-react';
import { useState } from 'react';
import {
    ExportButton,
    Stars,
    useProducts,
} from '@/components/admin/products/catalog';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { create, index } from '@/routes/admin/products';

export default function ProductDetails({ id }: { id: string }) {
    const [items] = useProducts(),
        p = items.find((item) => item.id === Number(id)),
        [color, setColor] = useState(''),
        [size, setSize] = useState(''),
        [photo, setPhoto] = useState(0),
        [dialog, setDialog] = useState('');

    if (!p) {
        return (
            <section className="ka-card p-6">
                <h1>Product not found</h1>
                <Link className="ka-btn" href={index()}>
                    Back to products
                </Link>
            </section>
        );
    }

    const images = p.images?.length
        ? p.images
        : [p.productImage, p.productImage, p.productImage];

    return (
        <>
            <Head title={p.productName} />
            <div className="ka-title">
                <div className="flex items-center gap-3">
                    <Link
                        href={index()}
                        aria-label="Back to Products"
                        className="grid size-9 place-items-center"
                    >
                        <ArrowLeft size={16} />
                    </Link>
                    <h1>Product Details</h1>
                </div>
                <div className="flex gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
                    <ExportButton items={[p]} />
                    <Link href={create()} className="ka-btn primary">
                        <Plus size={16} />
                        Add New Product
                    </Link>
                </div>
            </div>
            <div className="grid items-start gap-4 lg:grid-cols-5">
                <section className="ka-card space-y-4 p-6 lg:col-span-2">
                    <button
                        aria-label="Enlarge product image"
                        className="block w-full"
                        onClick={() => setDialog('Product image')}
                    >
                        <img
                            src={images[photo]}
                            alt={p.productName}
                            className="aspect-square w-full rounded-2xl object-cover"
                        />
                    </button>
                    <div className="grid grid-cols-3 gap-3">
                        {images.map((img, i) => (
                            <button
                                key={i}
                                onClick={() => setPhoto(i)}
                                aria-label={'Select image ' + (i + 1)}
                            >
                                <img
                                    src={img}
                                    alt=""
                                    className="aspect-square w-full rounded-2xl border-2 border-background object-cover"
                                />
                            </button>
                        ))}
                    </div>
                    <div className="rounded-2xl border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
                            <span className="flex items-center gap-2 text-base">
                                <Store size={18} />
                                {p.brand}
                                <BadgeCheck
                                    size={15}
                                    className="text-primary"
                                />
                            </span>
                            <span className="hidden items-center gap-1 sm:flex">
                                <Star
                                    size={16}
                                    className="fill-amber-400 text-amber-400"
                                />
                                ({p.rating}){' '}
                                <span className="text-muted-foreground">
                                    17.5k reviews
                                </span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-4">
                            <span className="flex items-center gap-2 text-muted-foreground">
                                <MapPin size={16} />
                                New york, USA
                            </span>
                            <button
                                className="ka-btn"
                                onClick={() => setDialog(p.brand)}
                            >
                                View More
                            </button>
                        </div>
                    </div>
                </section>
                <section className="ka-card min-w-0 space-y-6 p-6 lg:col-span-3">
                    <div>
                        <span className="rounded-full border px-2 py-0.5 text-xs tracking-wider">
                            NEW ARRIVAL
                        </span>
                        <h2 className="my-3 text-3xl tracking-tight">
                            {p.productName}
                        </h2>
                        <div className="flex flex-wrap items-center gap-3">
                            <Stars value={p.rating} />[{p.rating}]{' '}
                            <a href="#reviews" className="text-primary">
                                {p.reviews} reviews
                            </a>
                            <span className="text-primary">1.919 Said</span>
                        </div>
                    </div>
                    <p className="text-3xl text-primary">
                        $ {p.price.toFixed(2).replace('.', ',')}
                    </p>
                    {[
                        [
                            'Available Colors',
                            ['Black', 'White', 'Green', 'Blue', 'Brown'],
                            color,
                            setColor,
                        ],
                        [
                            'Available Size',
                            ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
                            size,
                            setSize,
                        ],
                    ].map(([label, values, current, set]) => (
                        <div key={String(label)}>
                            <strong>{String(label)}</strong>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {(values as string[]).map((v) => (
                                    <button
                                        key={v}
                                        aria-pressed={v === current}
                                        className={
                                            'ka-btn h-8! min-w-11 ' +
                                            (v === current ? 'primary' : '')
                                        }
                                        onClick={() =>
                                            (set as (s: string) => void)(v)
                                        }
                                    >
                                        {v}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                    <div>
                        <strong>Description:</strong>
                        {p.description ? (
                            <p className="mt-2">{p.description}</p>
                        ) : (
                            <ul className="mt-2 list-disc space-y-2 pl-5 text-muted-foreground">
                                {[
                                    'Long-sleeve dress shirt in classic fit featuring button-down collar',
                                    'Comfortable and quality dress shirt',
                                    'Go To Classic button down shirt for all special occasions',
                                ].map((s) => (
                                    <li key={s}>{s}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div>
                        <strong>Shipping Information</strong>
                        <div className="mt-3 grid overflow-hidden rounded-xl border sm:grid-cols-3">
                            {[
                                ['Delivery', 'Jakarta, Indonesia'],
                                ['Shipping', 'International Shipping'],
                                ['Arrive', 'Estimated on 27 Dec'],
                            ].map(([t, v]) => (
                                <div
                                    className="flex min-w-0 items-center gap-3 border-b p-4 last:border-0 sm:border-r sm:border-b-0"
                                    key={t}
                                >
                                    <span className="grid size-10 shrink-0 place-items-center rounded-full border">
                                        <Truck size={16} />
                                    </span>
                                    <div className="min-w-0">
                                        <small className="text-muted-foreground">
                                            {t}
                                        </small>
                                        <p title={v} className="truncate">
                                            {v}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div id="reviews">
                        <strong>Reviews</strong>
                        <div className="mt-3 grid gap-4 sm:grid-cols-2">
                            {[1, 2].map((n) => (
                                <article
                                    key={n}
                                    className="space-y-2 rounded-2xl border p-4"
                                >
                                    <p>Alex Mathio</p>
                                    <div className="flex flex-wrap items-center justify-between gap-1">
                                        <Stars />
                                        <small className="text-muted-foreground">
                                            13 Oct 2024
                                        </small>
                                    </div>
                                    <p className="leading-relaxed text-muted-foreground">
                                        “NextGen's dedication to sustainability
                                        and ethical practices resonates strongly
                                        with today’s consumers, positioning the
                                        brand as a responsible choice in the
                                        fashion world.”
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
            <Dialog open={!!dialog} onOpenChange={() => setDialog('')}>
                <DialogContent aria-describedby={undefined}>
                    <DialogTitle>{dialog}</DialogTitle>
                    {dialog === 'Product image' ? (
                        <img
                            src={images[photo]}
                            alt={p.productName}
                            className="w-full rounded-xl"
                        />
                    ) : (
                        <p>New york, USA · {p.rating} stars · 17.5k reviews</p>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
