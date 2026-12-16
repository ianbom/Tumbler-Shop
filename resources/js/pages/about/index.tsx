import { Head, Link } from '@inertiajs/react';
import ShopLayout from '@/layouts/shop-layout';
import { blog, list } from '@/routes';

export default function AboutPage() {
    return (
        <ShopLayout>
            <Head title="Tentang Tumbler">
                <meta
                    name="description"
                    content="Kenali katalog demo Tumbler dan temukan botol minum berdasarkan model, warna, dan kapasitas."
                />
            </Head>
            <div className="shop-container grid items-center gap-8 py-12 md:grid-cols-2 md:py-20">
                <section>
                    <h1 className="shop-page-title text-5xl leading-tight text-ink md:text-6xl">
                        Tentang Tumbler
                    </h1>
                    <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
                        Tumbler adalah toko botol minum yang membantu Anda
                        membandingkan model, warna, dan kapasitas pada satu
                        halaman produk. Katalog saat ini berisi data demo.
                    </p>
                    <Link
                        href={list.url()}
                        className="shop-button shop-button-primary mt-6"
                    >
                        Lihat katalog
                    </Link>
                </section>
                <img
                    src="/img/tumbler/site/about.webp"
                    alt="Wadah minum tembaga dan dua gelas pakai ulang"
                    className="w-full rounded-xl"
                />
            </div>
            <section className="bg-surface-soft py-10">
                <div className="shop-container">
                    <h2 className="shop-page-title text-3xl text-ink">
                        Pilih sesuai kebutuhan
                    </h2>
                    <p className="mt-3 max-w-lg text-muted-foreground">
                        Bandingkan kapasitas dan jenis tutup, lalu periksa harga
                        dan stok varian sebelum menambahkannya ke keranjang.
                    </p>
                    <Link
                        href={blog.url()}
                        className="mt-4 inline-block text-primary underline"
                    >
                        Baca panduan tumbler
                    </Link>
                </div>
            </section>
        </ShopLayout>
    );
}
