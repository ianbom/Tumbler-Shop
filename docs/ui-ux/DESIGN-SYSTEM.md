# Sistem desain Tumbler

Nilai di bawah berasal dari CSS dan komponen sumber storefront AxeGear. Rancangan adaptasi Tumbler, termasuk bahasa antarmuka, foto, pilihan kapasitas × warna, dan kriteria penerimaan, ada di [desain storefront](../../design.md). Kontrak tiap layar ada di [spesifikasi halaman](PAGE-SPECIFICATION.md).

Pengelompokan token dan prinsip pemakaian mengadaptasi format Awesome DESIGN.md. Nilai diambil dari CSS dan komponen repo. [Referensi struktur](https://github.com/VoltAgent/awesome-design-md)

## Warna

Tailwind 4 memetakan utilitas warna semantik melalui `@theme`. `:root` dan `.dark` mendefinisikan nilai global. `.shop-surface` mendefinisikan token storefront terpisah dan menerapkan skema terang. Form checkout, akun, dan detail produk juga memakai beberapa warna global atau nilai langsung. [Sumber CSS](../../resources/css/app.css#L12)

| Peran | Token storefront | Nilai | Pemakaian |
| --- | --- | --- | --- |
| Kanvas | `--shop-white` | `#FFFFFF` | Permukaan halaman dan panel |
| Tinta | `--shop-ink` | `#0A0A0A` | Judul, tombol utama, chip kategori aktif, dan footer |
| Teks | `--shop-text` | `#2C2C2C` | Navigasi dan isi |
| Teks redup | `--shop-muted` | `#6E6558` | Breadcrumb, jumlah hasil, dan harga awal |
| Permukaan hangat | `--shop-surface` | `#F9F8F6` | Pengumuman, filter, foto, dan panel keranjang |
| Garis | `--shop-line` | `#E8E3DC` | Garis tepi dan pemisah |
| Anggur | `--shop-wine` | `#8A2020` | Fokus, harga promo, dan tautan |
| Merah promo | `--shop-sale` | `#75060F` | Pita promo dan aksen promosi |
| Emas gelap | `--shop-gold` | `#8A6D1F` | Label produk dan pengumuman |
| Emas terang | Nilai langsung | `#D8AE30` | Aksen dan fokus di footer |
| Hijau | Nilai langsung | `#1DCA61` | Latar tombol bantuan |

| Peran global dan admin | Terang | Gelap di CSS |
| --- | --- | --- |
| `background`, `foreground` | `#FFFFFF`, `#1A1A1A` | `#1A1A1A`, `#FFFFFF` |
| `card`, `card-foreground` | `#FFFFFF`, `#1A1A1A` | `#171717`, `#FFFFFF` |
| `primary`, `primary-foreground` | `#F58220`, `#FFFFFF` | `#F58220`, `#FFFFFF` |
| `muted`, `muted-foreground` | `#F2F2F2`, `#707070` | `#222222`, `#B8B8B8` |
| `border`, `input`, `ring` | `#E5E5E5`, `#CFCFCF`, `#1A1A1A` | `#333333`, `#555555`, `#FFFFFF` |
| `success`, `warning`, `error` | `#16803C`, `#F59E0B`, `#C81E1E` | Mewarisi nilai terang |
| `sidebar`, `sidebar-foreground` | `#F58220`, `#FFFFFF` | `#F58220`, `#FFFFFF` |

Kontrol tampilan menawarkan terang, gelap, dan sistem. Hook saat ini menghapus kelas `dark`, menyimpan `light`, dan menetapkan `color-scheme: light`. Token gelap pada tabel mencatat deklarasi sumber. [Pilihan tampilan](../../resources/js/components/appearance-tabs.tsx) · [Hook](../../resources/js/hooks/use-appearance.tsx)

## Tipografi, ukuran, dan jarak

| Bagian | Aturan di sumber |
| --- | --- |
| Dasar dan admin | Poppins, Arial, sans-serif untuk `font-sans` dan `font-serif`. Teks dasar berbobot 400 dengan angka tabular. |
| Bingkai toko | Inter pada `.shop-surface`, Poppins pada `.shop-main`. Navigasi, filter, chip, kartu, dan footer memakai Jost. |
| Judul katalog | Cormorant Garamond 500, kapital, tinggi baris 1,05. `clamp(26px, 8.5vw, 34px)`, berubah menjadi `clamp(34px, 5vw, 52px)` mulai 768 px. |
| Auth | Kanvas putih, formulir hingga 460 px, judul 38 px menjadi 44 px pada `sm`. Ilustrasi hanya tampil mulai `lg`. |
| Akun pembeli | Hero lebar hingga 1760 px, menu horizontal di layar kecil, sidebar 360 px mulai `lg`. |
| Radius dan elevasi | Token radius 2/4/6/8/12 px. Bayangan global untuk kontrol ringan, dropdown, dan modal. Kartu katalog beradius 10 px, menjadi 12 px mulai 768 px. |

Google Fonts memasok Poppins, Cormorant Garamond, Inter, dan Jost. Blade juga meminta Jost dan Fraunces dari Bunny Fonts. Font cadangan mengikuti daftar keluarga CSS. [Tipografi CSS](../../resources/css/app.css#L1) · [Blade](../../resources/views/app.blade.php#L15) · [Auth](../../resources/js/layouts/auth-layout.tsx) · [Akun](../../resources/js/layouts/profile-layout.tsx)

## Tata letak responsif

| Bagian | Perilaku |
| --- | --- |
| Kontainer dan header | Lebar hingga 1280 px. Gutter 24 px menjadi 32 px di 1024 px. Baris header sticky minimum 92 px. Pencarian berdiri sendiri di bawah 768 px. Navigasi teks tampil mulai 1024 px. |
| Filter dan chip | Chip urutan dan kategori dapat digulir di bawah 768 px, lalu membungkus. Panel filter kiri `min(92vw, 340px)` menjadi sidebar sticky 240 px dengan jarak 48 px ke hasil mulai 1024 px. |
| Katalog | Dua kolom di bawah 640 px, tiga mulai 640 px. Gap kolom 12, 16, dan 24 px pada dasar, 768 px, dan 1024 px. Gap baris desktop 48 px. Foto `cover` berasio 1:1,22. |
| Kartu | Label editorial kiri atas, pita promo kiri, diskon kanan bawah. Wishlist kiri bawah pindah ke kanan atas di 768 px. Tombol aksi selebar kartu pada layar kecil. |
| Panel dan footer | Menu kiri hingga 320 px, keranjang kanan hingga 420 px dengan isi dapat digulir. Footer bertumpuk di layar kecil dan empat kolom mulai 768 px. Tombol bantuan tetap di kanan bawah. |
| Paginasi | Maksimal dua nomor pada tiap sisi halaman aktif. Label sebelumnya/berikutnya tampil mulai 480 px. Kontrol ikon memiliki nama aksesibel. |
| Admin | Komponen sidebar memakai deteksi batas 768 px untuk panel seluler. Sidebar desktop bisa diciutkan, dengan preferensi pada cookie `sidebar_state`. |

[CSS storefront](../../resources/css/app.css#L303) · [Katalog](../../resources/js/pages/customer/products/list-product.tsx#L283) · [Sidebar](../../resources/js/components/ui/sidebar.tsx) · [Batas seluler](../../resources/js/hooks/use-mobile.tsx)

## Komponen dan keadaan

| Komponen | Keadaan yang ditangani | Sumber |
| --- | --- | --- |
| Pencarian, menu dan keranjang | Pencarian menuju katalog. Dialog Radix untuk menu dan keranjang. Keranjang punya keadaan memuat, kosong, dan berisi. | [Navbar](../../resources/js/components/Navbar.tsx) |
| Kartu katalog | Produk biasa, unggulan atau baru, harga promo, gambar kosong, habis, dan wishlist terpilih. Label `Unggulan` berasal dari kartu. Backend masih memasok `NEW` untuk produk baru. Gambar kedua dapat tampil saat hover. | [ShopProductCard](../../resources/js/components/ShopProductCard.tsx) · [Badge katalog](../../app/Services/Customer/ProductBrowsingService.php#L450) |
| Carousel beranda | Banner dari backend atau aset cadangan. Kontrol sebelumnya, berikutnya, dan jeda saat ada beberapa banner. Putar otomatis berhenti saat fokus, hover, jeda, atau preferensi gerak berkurang. | [Beranda](../../resources/js/pages/welcome.tsx#L107) |
| Detail produk | Galeri dengan thumbnail dan keadaan tanpa gambar, warna tersedia atau habis, harga diskon, kuantitas, pesan stok keranjang, dan pengiriman form berjalan. | [Detail](../../resources/js/pages/customer/products/detail-product.tsx) |
| Tabel admin | Batas dan bagian judul bersama, paginasi, ukuran halaman, badge status/aktif, thumbnail tanpa foto, dan baris kosong. | [Katalog admin](../../resources/js/pages/admin/catalog/shared.tsx) · [Paginasi](../../resources/js/pages/admin/pagination.tsx) |
| Penjualan dan pemasaran | Badge pembayaran/pesanan/pengiriman dan tanda sudah dibaca. Gunakan teks status bersama warna. | [Penjualan](../../resources/js/pages/admin/sales/shared.tsx) · [Pemasaran](../../resources/js/pages/admin/marketing/shared.tsx) |
| Umpan balik | Pola kesalahan per bidang, toast Sonner, kontrol nonaktif saat mengirim, dan dialog konfirmasi pada tindakan yang memerlukannya. | [Primitif UI](../../resources/js/components/ui) · [Pesan flash](../../resources/js/hooks/use-flash-toast.ts) |

Lucide menyediakan ikon untuk navigasi dan kontrol. Radix menyediakan primitif dialog, menu, tooltip, dan pemilih. Logo, gambar login, hero cadangan, serta aset galeri berasal dari `public/`. Konten juga dapat memakai URL gambar dari backend. Halaman tentang, galeri, dan akun memuat beberapa foto Unsplash. Peta alamat memakai Leaflet. [Dependensi](../../package.json) · [Logo](../../public/logo-shay) · [Aset toko](../../public/img) · [Peta alamat](../../resources/js/pages/customer/manage-address/manage-address.tsx)

## Aksesibilitas dan selisih yang tercatat

Storefront memiliki tautan lompat ke `#shop-main`, fokus anggur di permukaan terang, label pada kontrol ikon utama, dan media query untuk mengurangi animasi marquee, overlay, dan panel. Beberapa kontrol sekunder seperti wishlist katalog berukuran 34 px pada tablet. Uji urutan Tab, Escape, pengembalian fokus, dan area sentuh 44 × 44 px untuk tindakan utama sesuai [rancangan](../../design.md#aksesibilitas). [Shell toko](../../resources/js/layouts/shop-layout.tsx) · [CSS fokus](../../resources/css/app.css#L327) · [Gerak berkurang](../../resources/css/app.css#L1869)

| Pasangan solid dari sumber | Rasio luminans relatif | Implikasi terhadap target |
| --- | ---: | --- |
| Putih `#FFFFFF` / oranye `#F58220` | 2,59:1 | Di bawah 4,5:1 untuk teks biasa dan 3:1 untuk teks besar. Muncul pada tombol dan navigasi admin. |
| Putih `#FFFFFF` / hijau `#1DCA61` | 2,17:1 | Di bawah 3:1 untuk ikon tombol bantuan. |
| Hitam `#0A0A0A` / hijau `#1DCA61` | 9,12:1 | Pasangan yang memenuhi arahan ikon gelap pada desain. |
| Anggur `#8A2020` / hangat `#F9F8F6` | 8,57:1 | Memenuhi target indikator fokus 3:1 pada permukaan ini. |
| Redup `#6E6558` / putih `#FFFFFF` | 5,73:1 | Memenuhi target teks biasa 4,5:1 pada permukaan ini. |
| Emas gelap `#8A6D1F` / putih `#FFFFFF` | 4,90:1 | Memenuhi target teks biasa 4,5:1 pada permukaan ini. |

Rasio dihitung dari nilai sRGB sumber, dengan rumus `(Lterang + 0,05) / (Lgelap + 0,05)`. Audit browser masih diperlukan untuk lapisan transparan, hover, fokus aktual, dan isi yang menimpa gambar. [Nilai global](../../resources/css/app.css#L84) · [Tombol bantuan](../../resources/css/app.css#L898)

Detail dan akun masih memakai beberapa label berbahasa Inggris dan aksen oranye. Identitas AxeGear ada di footer, gambar, favicon, dan metadata. `app.tsx` memakai cadangan nama `Anemi`. Salinan Tumbler dan aset final mengikuti keputusan pemilik di [desain](../../design.md#keputusan-yang-masih-terbuka). [Footer](../../resources/js/components/Footer.tsx) · [Nama aplikasi](../../resources/js/app.tsx#L9)

## Pemeriksaan visual

Bandingkan beranda, katalog, detail, dan shell pada 390 × 844, 768 × 1024, serta 1440 × 900. Periksa menu, filter, keranjang, harga, pembungkusan nama panjang, gambar, dan fokus. Uji stok tersedia, habis, dan perubahan stok pada fixture. Kombinasi kapasitas × warna tanpa SKU masuk skenario penerimaan saat pemilih Tumbler diterapkan. [Matriks desain](../../design.md#acuan-visual-dan-verifikasi)

Manifest `public/build` tercatat di `5c58f98`. Sumber `c36e930` menambahkan tombol jeda dan penyesuaian tata letak carousel. Pemeriksaan visual sumber terkini memerlukan build yang sesuai di lingkungan uji. Pemeriksaan dokumentasi ini menggunakan sumber dan manifest, tanpa membuka storefront. [Carousel](../../resources/js/pages/welcome.tsx#L118) · [Manifest](../../public/build/manifest.json)
