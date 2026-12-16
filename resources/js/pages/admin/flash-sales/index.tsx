import { Form, Head } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    EmptyState,
    formatPrice,
    PageHeader,
    StatusBadge,
    TableShell,
    Thumbnail,
} from '@/pages/admin/catalog/shared';
import { destroy, store, update } from '@/routes/admin/flash-sales';

type ProductOption = { id: number; name: string; sku: string | null };
type FlashSale = {
    id: number;
    name: string;
    sku: string | null;
    image: string | null;
    price: number | null;
    status: string;
    created_at: string;
};
type Action = { mode: 'add' } | { mode: 'edit' | 'delete'; sale: FlashSale };

const date = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeZone: 'Asia/Jakarta',
});

function ProductDialog({
    action,
    products,
    close,
}: {
    action: Action;
    products: ProductOption[];
    close: () => void;
}) {
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState<number[]>([]);
    const adding = action.mode === 'add';
    const deleting = action.mode === 'delete';
    const query = search.trim().toLowerCase();
    const options = products.filter(({ name, sku }) =>
        `${name} ${sku ?? ''}`.toLowerCase().includes(query),
    );

    function selectProduct(id: number, checked: boolean) {
        if (!adding) {
            setSelected([id]);

            return;
        }

        setSelected(
            checked
                ? [...selected, id]
                : selected.filter((value) => value !== id),
        );
    }

    return (
        <Dialog open onOpenChange={(open) => !open && close()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {adding
                            ? 'Tambah Produk'
                            : deleting
                              ? 'Hapus dari Flash Sale?'
                              : 'Ganti Produk'}
                    </DialogTitle>
                    <DialogDescription>
                        {adding
                            ? 'Pilih satu atau beberapa produk terbit yang memiliki harga.'
                            : deleting
                              ? `${action.sale.name} akan dihapus dari Flash Sale. Produk tetap ada di katalog.`
                              : `Pilih pengganti untuk ${action.sale.name}.`}
                    </DialogDescription>
                </DialogHeader>
                <Form
                    className="grid min-w-0 gap-4"
                    action={
                        adding
                            ? store()
                            : deleting
                              ? destroy(action.sale.id)
                              : update(action.sale.id)
                    }
                    transform={() =>
                        adding
                            ? { product_ids: selected }
                            : deleting
                              ? {}
                              : { product_id: selected[0] }
                    }
                    onSuccess={close}
                >
                    {({ errors, processing }) => (
                        <>
                            {!deleting && (
                                <>
                                    <Input
                                        type="search"
                                        aria-label="Cari nama atau SKU"
                                        placeholder="Cari nama atau SKU"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                    />
                                    <div className="max-h-[40dvh] divide-y overflow-y-auto rounded-md border">
                                        {options.map(({ id, name, sku }) => (
                                            <label
                                                key={id}
                                                className="flex cursor-pointer items-center gap-3 p-3 text-sm hover:bg-muted"
                                            >
                                                <input
                                                    type={
                                                        adding
                                                            ? 'checkbox'
                                                            : 'radio'
                                                    }
                                                    name="selection"
                                                    checked={selected.includes(
                                                        id,
                                                    )}
                                                    onChange={(event) =>
                                                        selectProduct(
                                                            id,
                                                            event.target
                                                                .checked,
                                                        )
                                                    }
                                                />
                                                <span className="min-w-0 wrap-anywhere">
                                                    {name}
                                                    <span className="block text-xs text-muted-foreground">
                                                        {sku}
                                                    </span>
                                                </span>
                                            </label>
                                        ))}
                                        {!options.length && (
                                            <p className="p-3 text-sm text-muted-foreground">
                                                Tidak ada produk yang cocok.
                                            </p>
                                        )}
                                    </div>
                                </>
                            )}
                            <InputError
                                role="alert"
                                message={Object.values(errors)[0]}
                            />
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="outline">
                                        Batal
                                    </Button>
                                </DialogClose>
                                <Button
                                    type="submit"
                                    variant={
                                        deleting ? 'destructive' : 'default'
                                    }
                                    disabled={
                                        processing ||
                                        (!deleting && !selected.length)
                                    }
                                >
                                    {adding
                                        ? `Tambahkan (${selected.length})`
                                        : deleting
                                          ? 'Hapus'
                                          : 'Simpan'}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

export default function FlashSales({
    flashSales,
    products,
}: {
    flashSales: FlashSale[];
    products: ProductOption[];
}) {
    const [action, setAction] = useState<Action | null>(null);

    return (
        <>
            <Head title="Flash Sale" />
            <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    eyebrow="Pemasaran & Konten"
                    title="Flash Sale"
                    description="Harga mengikuti katalog. Hitung mundur diulang setiap pukul 00.00 WIB. Produk tetap sama sampai diganti."
                    action={
                        <Button
                            onClick={() => setAction({ mode: 'add' })}
                            disabled={!products.length}
                        >
                            <Plus /> Tambah Produk
                        </Button>
                    }
                />
                <TableShell
                    title="Produk Flash Sale"
                    description={`${flashSales.length} produk terdaftar`}
                >
                    {!products.length && (
                        <p className="mb-4 text-sm text-muted-foreground">
                            Tidak ada produk terbit lain dengan varian aktif
                            berharga.
                        </p>
                    )}
                    {!flashSales.length ? (
                        <EmptyState>
                            Tambahkan produk untuk menampilkan Flash Sale di
                            beranda.
                        </EmptyState>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead>
                                    <tr className="border-b text-muted-foreground">
                                        {[
                                            'Produk',
                                            'SKU',
                                            'Harga mulai',
                                            'Status',
                                            'Ditambahkan',
                                            'Aksi',
                                        ].map((label) => (
                                            <th
                                                key={label}
                                                scope="col"
                                                className="pr-4 pb-3 font-medium"
                                            >
                                                {label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {flashSales.map((sale) => (
                                        <tr
                                            key={sale.id}
                                            className="hover:bg-muted/40"
                                        >
                                            <td className="flex items-center gap-3 py-3 pr-4">
                                                <Thumbnail
                                                    src={sale.image}
                                                    alt=""
                                                />
                                                {sale.name}
                                            </td>
                                            <td className="pr-4">
                                                {sale.sku ?? '—'}
                                            </td>
                                            <td className="pr-4">
                                                {sale.price === null
                                                    ? 'Belum tersedia'
                                                    : formatPrice(sale.price)}
                                            </td>
                                            <td className="pr-4">
                                                <StatusBadge
                                                    status={sale.status}
                                                />
                                            </td>
                                            <td className="pr-4">
                                                {date.format(
                                                    new Date(sale.created_at),
                                                )}
                                            </td>
                                            <td>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setAction({
                                                            mode: 'edit',
                                                            sale,
                                                        })
                                                    }
                                                    disabled={!products.length}
                                                >
                                                    Ganti
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={`Hapus ${sale.name} dari Flash Sale`}
                                                    className="ml-2 text-destructive"
                                                    onClick={() =>
                                                        setAction({
                                                            mode: 'delete',
                                                            sale,
                                                        })
                                                    }
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </TableShell>
                {action && (
                    <ProductDialog
                        action={action}
                        products={products}
                        close={() => setAction(null)}
                    />
                )}
            </div>
        </>
    );
}
