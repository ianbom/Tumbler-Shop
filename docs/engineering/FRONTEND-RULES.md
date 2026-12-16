# Aturan frontend Tumbler

Frontend memakai Inertia 3, React 19, TypeScript strict, Vite 8, dan Tailwind 4. Ikuti [standar kode](CODING-STANDARDS.md) untuk aturan lintas bahasa. Kontrak rute dan layar ada di [spesifikasi halaman](../ui-ux/PAGE-SPECIFICATION.md). [Dependensi](../../package.json) · [Vite](../../vite.config.ts) · [TypeScript](../../tsconfig.json)

## Halaman, layout, dan props

- Ikuti [desain admin Kenkay](../ui-ux/admin/DESIGN.md) untuk semua halaman `/admin/*`. [CSS admin](../../resources/css/admin.css) diimpor oleh `app.css`. Gunakan `[data-admin-layout]` untuk konten dan `body:has([data-admin-layout])` untuk token, sidebar, dan portal di luar konten.

- Cocokkan nama pada `inertia('customer/products/list-product', $props)` dengan `resources/js/pages/customer/products/list-product.tsx`. Eksport komponen halaman sebagai default. Resolver memuat modul secara dinamis dari `pages/**/*.tsx`. Blade memasang entry CSS, entry React, dan aset halaman dari nama yang sama.
- Letakkan bingkai toko di `ShopLayout`. Layar profil, alamat, wishlist, pesanan, dan notifikasi memakai `ProfileLayout` di dalam bingkai toko. Resolver memilih `AuthLayout` untuk `auth/*`, `AppLayout` untuk `admin/*`, dan pasangan `AppLayout` serta `SettingsLayout` untuk `settings/*`. Gunakan `setLayoutProps` saat halaman perlu memasok judul atau breadcrumb ke layout persisten.
- Ketikkan props sesuai serializer/controller. Modelkan `null`, koleksi kosong, dan tipe parameter paginasi yang benar. Simpan tipe khusus layar dekat pemakainya. Tipe yang digunakan lintas modul berada di `resources/js/types`. Perbarui deklarasi `InertiaConfig` saat kontrak global berubah.
- Periksa semua pemakai sebelum mengubah `HandleInertiaRequests`. Props global mencakup `auth`, flash dan toast, `shop`, serta `sidebarOpen`. `shopCart` bersifat opsional. Navbar memintanya lewat `router.reload({ only: ['shopCart'] })` saat panel dibuka.
- Turunkan nilai tampilan dari props dan pilihan aktif. Simpan state lokal untuk interaksi seperti dialog, pilihan SKU, dan isian yang sedang diedit. Gunakan efek untuk sinkronisasi eksternal seperti timer, editor, dan peta. Pertahankan cleanup karena entry React memakai Strict Mode.

[Entry React](../../resources/js/app.tsx) · [Blade](../../resources/views/app.blade.php) · [Tipe global](../../resources/js/types/global.d.ts) · [Middleware Inertia](../../app/Http/Middleware/HandleInertiaRequests.php) · [Arsitektur](../architecture.md)

## Rute dan form

Gunakan Wayfinder untuk tautan dan mutasi Laravel baru atau yang disentuh. Rute bernama tersedia dari `@/routes`. Rute aksi controller tersedia dari `@/actions`. Ubah deklarasi Laravel, lalu regenerasikan lewat plugin Wayfinder pada Vite. `resources/js/routes`, `actions`, dan `wayfinder` merupakan hasil generasi. Plugin mengaktifkan `formVariants`. [Vite](../../vite.config.ts#L23) · [Aturan repo](../../AGENTS.md)

```tsx
import { Link } from '@inertiajs/react';
import { detail } from '@/routes';

export function ProductLink({ slug, name }: { slug: string; name: string }) {
    return <Link href={detail.url({ query: { product: slug } })}>{name}</Link>;
}
```

Untuk form deklaratif, `<Form {...store.form()}>` memasok action dan method, seperti pada masuk dan daftar. Gunakan `useForm` untuk isian terkontrol, upload, serta aksi yang perlu callback. Contohnya detail produk memanggil `cartForm.submit(addProductVariantToCartRoute(selectedVariant.id), options)`. Untuk permintaan JSON, `ShopProductCard` memakai `useHttp`, mengembalikan state lokal saat gagal, lalu memuat ulang props yang relevan saat berhasil. [Form masuk](../../resources/js/pages/auth/login.tsx) · [Detail produk](../../resources/js/pages/customer/products/detail-product.tsx) · [Wishlist](../../resources/js/components/ShopProductCard.tsx#L39)

Kelola pencarian, filter, urutan, dan halaman lewat query yang dapat dibagikan. Saat filter berubah, reset nomor halaman dan pertahankan filter yang relevan. Pakai `preserveState` atau `replace` saat interaksi membutuhkannya. Field error dan `processing` ikut kontrak Inertia. Pertahankan isian saat validasi gagal, tampilkan kesalahan dekat kontrol, dan cegah pengiriman ganda. Laravel menentukan validasi, otorisasi, harga, stok, dan status akhir. Sertakan keadaan kosong, memuat, gagal, serta izin ditolak sesuai layar. [Filter katalog](../../resources/js/pages/customer/products/list-product.tsx#L76) · [Aturan bisnis](../product/BUSINESS-RULES.md) · [Otorisasi](../security/AUTHORIZATION.md)

## TypeScript, gaya, dan komponen

- Gunakan alias `@/*` untuk impor dalam `resources/js`. Letakkan tipe pada impor tingkat atas seperti `import type { FormEvent } from 'react'`. ESLint mengurutkan grup builtin, external, internal, parent, sibling, index, lalu mengurutkan alfabetis di setiap grup. Pakai kurung kurawal pada setiap cabang. Ikuti konfigurasi untuk jarak di sekitar pernyataan kendali.
- Pasang kelas Tailwind dari token semantik yang cocok. Gunakan `cn` untuk menggabungkan kelas kondisional dengan `tailwind-merge`. Pertahankan CSS storefront pada `.shop-surface` dan gunakan primitif Radix/shadcn dari `components/ui` untuk kontrol yang setara. Lucide menyediakan ikon. Rujuk [sistem desain](../ui-ux/DESIGN-SYSTEM.md) untuk sumber warna, tipografi, responsivitas, dan keadaan.
- Pakai elemen semantik, label kontrol, urutan heading, dan fokus terlihat. Gunakan dialog Radix untuk panel modal agar tab, Escape, dan pemulihan fokus dapat diuji. Pelihara preferensi gerak berkurang. Beri nama aksesibel pada tombol ikon dan sampaikan status melalui teks atau `aria-live` saat sesuai.
- ESLint mengecualikan direktori Wayfinder, `public`, dan `resources/js/components/ui/*`. Prettier mengecualikan primitif UI serta template email. Prettier memakai petik tunggal, indent empat spasi, dan plugin pengurutan kelas Tailwind. Pertahankan pengecualian optimasi Vite `leaflet` dan `react-leaflet` kecuali perilaku peta diuji kembali.

[ESLint](../../eslint.config.js) · [Prettier](../../.prettierrc) · [Pengecualian format](../../.prettierignore) · [shadcn](../../components.json) · [Utilitas](../../resources/js/lib/utils.ts) · [Vite](../../vite.config.ts#L8)

## Editor, konten, dan aset

Form produk admin memakai Tiptap dengan StarterKit dan Highlight. `onUpdate` mengirim HTML atau string kosong ke form. Nilai eksternal disinkronkan lewat `setContent(value, { emitUpdate: false })` agar tidak membentuk siklus pembaruan. Uji edit data lama, pengosongan isian, dan format yang dipertahankan saat disimpan. [Editor produk](../../resources/js/pages/admin/products/form.tsx#L530)

Detail produk memakai `HTMLRender` untuk deskripsi teks dan HTML. Renderer melakukan escape teks biasa dan penyaringan HTML berbasis regex. Perlakukan penyaringan ini sebagai normalisasi lama. Untuk konten tak tepercaya, gunakan render terstruktur atau sanitasi dengan daftar izin yang sesuai sebelum menyisipkan HTML mentah. Tinjau batas data saat mengubah editor, renderer, atau asal HTML. [HTMLRender](../../resources/js/components/HTMLRender.tsx) · [Deskripsi produk](../../resources/js/pages/customer/products/detail-product.tsx#L1050)

Gunakan aset lokal atau URL yang diterima dari kontrak backend. Beri `alt` yang menjelaskan gambar informatif dan pertahankan keadaan tanpa gambar. Gunakan `loading="lazy"` pada media katalog yang sesuai. Uji juga gambar yang gagal dimuat, foto varian, dan gambar utama cadangan. [Kartu produk](../../resources/js/components/ShopProductCard.tsx) · [Aset](../../public/img)

## Pemeriksaan

| Perintah | Pemeriksaan |
| --- | --- |
| `npm run lint:check` | ESLint tanpa perbaikan otomatis |
| `npm run format:check` | Format file yang tercakup di `resources/` |
| `npm run types:check` | TypeScript tanpa emit |
| `npm run build` | Build produksi Vite, termasuk aset dan manifest |
| `composer run ci:check` | Pemeriksaan frontend, Pint, dan Pest |

Gunakan tes Laravel `assertInertia` untuk nama komponen dan bentuk props. Verifikasi interaksi, key/fokus, dan tata letak lewat browser pada lingkungan uji dengan data fixture. Jalankan formatter penulis secara sengaja. Manifest di `public/build` berasal dari `5c58f98`, sementara perubahan carousel di `c36e930` hanya ada di sumber. Cocokkan build dengan versi sumber sebelum menyimpulkan perilaku browser. [Skrip npm](../../package.json#L5) · [Skrip Composer](../../composer.json) · [Matriks visual](../../design.md#acuan-visual-dan-verifikasi)
