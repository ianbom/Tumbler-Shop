import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import ShopLayout from '@/layouts/shop-layout';

type Category = { id: number; name: string; slug: string };
type GalleryImage = { id: number; image_url: string; alt_text: string; categories: Category[] };
type Props = { categories: Category[]; images: GalleryImage[] };

const heroImage = '/img/tumbler/site/gallery.webp';

export default function Gallery({ categories, images }: Props) {
    const [activeTab, setActiveTab] = useState('All');
    const visibleImages = useMemo(() => activeTab === 'All' ? images : images.filter((image) => image.categories.some((category) => category.name === activeTab)), [activeTab, images]);

    return <ShopLayout><Head title="Galeri Tumbler"><meta name="description" content="Lihat ilustrasi model dan warna pada katalog demo Tumbler." /></Head><div className="bg-white text-[14px] text-ink">
        <section className="relative h-[320px] overflow-hidden sm:h-[340px]"><img src={heroImage} alt="Empat botol minum pakai ulang dengan bentuk berbeda" className="absolute inset-0 h-full w-full object-cover object-[65%_45%]" /><div className="absolute inset-0 bg-gradient-to-r from-white via-white/88 to-white/0" /><div className="relative mx-auto flex h-full max-w-[1640px] items-center px-7 py-9 sm:px-11 lg:px-[76px]"><div className="max-w-[390px]"><p className="flex items-center gap-3 text-[13px] font-bold tracking-[0.04em] uppercase"><span className="h-px w-6 bg-primary" />Visual Showcase</p><h1 className="shop-page-title mt-3 text-[38px] leading-[0.93] uppercase sm:text-[50px]">Galeri Tumbler</h1><p className="mt-4 max-w-[420px] text-[16px] leading-[1.5]">Lihat ilustrasi model dan warna pada katalog demo Tumbler.</p><Link href="/list" className="mt-5 inline-flex items-center gap-3 text-[14px] font-bold text-primary">View Latest Collection <ArrowRight className="h-4 w-4" /></Link></div></div></section>
        <section aria-label="Gallery categories" className="border-b border-hairline"><div className="scrollbar-hide flex overflow-x-auto px-5 sm:px-7"><div className="mx-auto flex min-w-max items-center gap-7 sm:gap-10 md:gap-[52px]"><button type="button" aria-pressed={activeTab === 'All'} onClick={() => setActiveTab('All')} className={`relative rounded-none px-0 py-5 text-[13px] leading-none font-semibold whitespace-nowrap ${activeTab === 'All' ? 'text-primary' : 'text-ink hover:text-primary'}`}>All{activeTab === 'All' && <span className="absolute right-[-12px] bottom-0 left-[-12px] h-px bg-primary" />}</button>{categories.map((category) => <button key={category.id} type="button" aria-pressed={activeTab === category.name} onClick={() => setActiveTab(category.name)} className={`relative rounded-none px-0 py-5 text-[13px] leading-none font-semibold whitespace-nowrap ${activeTab === category.name ? 'text-primary' : 'text-ink hover:text-primary'}`}>{category.name}{activeTab === category.name && <span className="absolute right-[-12px] bottom-0 left-[-12px] h-px bg-primary" />}</button>)}</div></div></section>
        <section className="px-4 py-10 sm:px-7 sm:py-14">{visibleImages.length > 0 ? <div className="grid grid-flow-dense auto-rows-[165px] grid-cols-2 gap-2 sm:auto-rows-[190px] sm:grid-cols-4 sm:gap-3">{visibleImages.map((image, index) => <div key={image.id} className={`overflow-hidden bg-surface-soft ${index === 0 || index === 8 ? 'row-span-2' : index === 2 || index === 3 || index === 7 || index === 10 || index === 13 || index === 15 ? 'col-span-2' : ''}`}><img src={image.image_url} alt={image.alt_text} className="h-full w-full object-cover" /></div>)}</div> : <div className="border border-hairline px-6 py-16 text-center"><h2 className="text-lg font-black uppercase">No gallery images</h2><p className="mt-2 text-sm text-muted-foreground">This category does not have any active images yet.</p></div>}</section>
    </div></ShopLayout>;
}
