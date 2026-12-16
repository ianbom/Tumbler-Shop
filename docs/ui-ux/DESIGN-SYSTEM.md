# Sistem desain Tumbler

Storefront, autentikasi, dan admin berbagi palet Kenkay. Ikuti [desain storefront](../../design.md) untuk toko dan [desain admin](admin/DESIGN.md) untuk seluruh panel admin. Aturan admin di bawah mencatat tampilan yang berjalan sebelum perombakan. [Spesifikasi halaman](PAGE-SPECIFICATION.md)

Pengelompokan token dan prinsip pemakaian mengadaptasi format Awesome DESIGN.md. [Referensi struktur](https://github.com/VoltAgent/awesome-design-md)

## Warna

### Palet target storefront Tumbler

Gunakan nilai dan nama warna dari [palet storefront](../../design.md#warna-dan-tipografi).

| Komponen atau keadaan | Pemakaian warna |
| --- | --- |
| Tombol utama | Latar merah, isi putih. Hover dan saat ditekan memakai merah tua. |
| Tombol sekunder dan input | Latar putih. Tombol sekunder memakai teks dan garis merah. Input memakai teks gelap dan garis kontrol. |
| Chip, varian, dan filter | Pilihan aktif memakai latar pink muda, teks dan garis merah, serta tanda centang. Untuk pemilih warna di detail produk, gunakan tombol teks dan tandai pilihan aktif dengan garis bawah. |
| Fokus keyboard | Garis fokus 2 px dengan jarak 2 px dari kontrol. Pada chip yang dapat digulir, garis berada di dalam agar tetap terlihat. Gunakan merah di atas putih atau pink muda, dan putih di footer merah tua. Tombol bantuan dan kontrol banner memakai garis putih di dalam garis merah agar fokus terlihat pada beragam latar. |
| Promo dan ringkasan | Harga promo merah pada latar terang. Pita promo merah berteks putih. Ringkasan keranjang dan checkout memakai pink muda dengan teks gelap. |
| Kesalahan, berhasil, dan stok habis | Kesalahan memakai teks merah dengan pesan di dekat kontrol. Keberhasilan dan stok habis memakai teks gelap dengan label yang menjelaskan status. Cap stok habis pada foto produk berlatar putih. |
| Footer | Latar merah tua, teks dan tautan putih. Garisbawahi tautan dan pakai pink muda saat hover. |

| Pasangan solid target | Kontras sRGB |
| --- | ---: |
| Putih pada merah | 6,37:1 |
| Putih pada merah tua | 9,00:1 |
| Merah pada pink muda | 5,81:1 |
| Teks gelap pada pink muda | 15,19:1 |
| Teks sekunder pada pink muda | 6,00:1 |
| Garis kontrol pada putih | 4,33:1 |
| Garis kontrol pada pink muda | 3,95:1 |
| Pink muda pada merah tua | 8,20:1 |

Pink muda pada putih memiliki kontras 1,10:1. Pakai garis kontrol atau garis merah untuk menandai batas yang diperlukan. Periksa fokus keyboard, keadaan hover, dan kontras pada komponen yang berada di atas foto saat menambah atau mengubah komponen.

### Warna di CSS saat ini

Tailwind 4 memetakan utilitas warna melalui `@theme inline`, sehingga `bg-primary`, `text-muted-foreground`, dan `border-input` membaca token pada elemen yang memakainya. `.shop-surface` menetapkan nilai storefront dan autentikasi. Saat `AppLayout` merender area admin, penanda `data-admin-layout` mengaktifkan token pada `body` agar menu, dialog, dan panel portal ikut bertema. Status seperti pembayaran berhasil dan kendala pengiriman memakai warna status dan label teks. [Sumber CSS](../../resources/css/app.css)

| Peran | Token storefront |
| --- | --- |
| Putih | `--shop-white` |
| Pink muda | `--shop-surface` |
| Merah dan merah tua | `--shop-red`, `--shop-red-dark` |
| Teks utama dan sekunder | `--shop-ink`, `--shop-muted` |
| Garis kontrol | `--shop-control` |
| Garis pemisah | `--shop-line`, campuran garis kontrol dan putih |

| Cadangan global | Terang | Gelap di CSS |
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
| Dasar | Funnel Sans untuk `font-sans` dan Funnel Display untuk `font-serif`, dengan Arial sebagai cadangan. Angka tabular dipakai untuk nilai transaksi. |
| Admin saat ini | Funnel Display untuk judul halaman dan Funnel Sans untuk navigasi dan kontrol. [CSS admin](../../resources/css/admin.css) memakai token bersama. Target perombakan memakai DM Sans. |
| Bingkai toko | Funnel Sans untuk isi dan kontrol pada `.shop-surface` dan `.shop-main`. |
| Judul storefront | Funnel Display. Judul katalog memakai huruf kapital, tinggi baris 1,05, dan `clamp(26px, 8.5vw, 34px)`, berubah menjadi `clamp(34px, 5vw, 52px)` mulai 768 px. |
| Autentikasi | Form putih hingga 460 px, tautan logo ke beranda, dan judul Funnel Display. Panel ilustrasi pink muda tampil mulai `lg`. |
| Akun pembeli | Header pink muda dan kontainer toko hingga 1280 px. Chip navigasi membungkus di layar kecil, lalu menjadi sidebar putih 220 px mulai `lg`. Pilihan aktif memakai tanda centang dan status aksesibel. |
| Radius dan elevasi | Token radius 2/4/6/8/12 px. Bayangan global untuk kontrol ringan, dropdown, dan modal. Bingkai foto pada kartu produk dan kategori beranda beradius 10 px, menjadi 12 px mulai 768 px. |

Blade memuat Funnel Display dan Funnel Sans dari Google Fonts. [Tipografi CSS](../../resources/css/app.css#L9) · [Blade](../../resources/views/app.blade.php#L18) · [Auth](../../resources/js/layouts/auth-layout.tsx) · [Akun](../../resources/js/layouts/profile-layout.tsx)

## Tata letak responsif

| Bagian | Perilaku |
| --- | --- |
| Kontainer dan header | Lebar hingga 1280 px. Gutter 24 px menjadi 32 px di 1024 px. Baris header sticky minimum 72 px, naik ke 84 px mulai 768 px. Pencarian pil berdiri sendiri di bawah 768 px. Navigasi teks tampil mulai 1024 px. |
| Filter katalog | Panel filter kiri `min(92vw, 340px)` menjadi sidebar sticky 240 px dengan jarak 48 px ke hasil mulai 1024 px. Dropdown Urutkan selebar kolom mengikuti Ketersediaan. Tautan kategori ditata vertikal di bawahnya, dengan latar pink muda, garis merah, dan tanda centang pada pilihan aktif. |
| Katalog | Dua kolom di bawah 640 px, tiga mulai 640 px. Gap kolom 12, 16, dan 24 px pada dasar, 768 px, dan 1024 px. Gap baris desktop 48 px. Foto `cover` berasio 1:1,22. |
| Flash Sale | Di antara Kategori Produk dan Best Sellers, gunakan carousel kartu katalog dengan kontrol geser sendiri. Ikon petir dan kotak waktu merah dengan angka putih. Tampilkan teks “Diulang setiap hari pukul 00.00 WIB”. Sembunyikan seluruh bagian saat kosong. |
| Kartu | Label editorial kiri atas, pita promo kiri, diskon kanan bawah. Wishlist kiri bawah pindah ke kanan atas di 768 px. Tombol aksi selebar kartu pada layar kecil. |
| Panel dan footer | Menu kiri hingga 320 px, keranjang kanan hingga 420 px dengan isi dapat digulir. Footer bertumpuk di layar kecil dan empat kolom mulai 768 px. Tombol bantuan tetap di kanan bawah. |
| Paginasi | Maksimal dua nomor pada tiap sisi halaman aktif. Label sebelumnya/berikutnya tampil mulai 480 px. Kontrol ikon memiliki nama aksesibel. |
| Admin | Sidebar putih dengan menu aktif pink muda, teks merah, dan garis merah. Di bawah 768 px, navigasi memakai panel modal dengan Escape dan pemulihan fokus. Sidebar desktop bisa diciutkan dengan preferensi pada cookie `sidebar_state`. |

[CSS storefront](../../resources/css/app.css#L303) · [Katalog](../../resources/js/pages/customer/products/list-product.tsx#L283) · [Sidebar](../../resources/js/components/ui/sidebar.tsx) · [Batas seluler](../../resources/js/hooks/use-mobile.tsx)

## Komponen dan keadaan

| Komponen | Keadaan yang ditangani | Sumber |
| --- | --- | --- |
| Pencarian, menu dan keranjang | Pencarian menuju katalog. Dialog Radix untuk menu dan keranjang. Keranjang punya keadaan memuat, kosong, dan berisi. | [Navbar](../../resources/js/components/Navbar.tsx) |
| Kartu produk | Katalog, beranda, dan rekomendasi detail memakai kartu yang sama untuk produk biasa, unggulan atau baru, harga promo, gambar kosong, stok habis, dan wishlist terpilih. | [ShopProductCard](../../resources/js/components/ShopProductCard.tsx) |
| Carousel beranda | Banner dari backend atau aset cadangan. Kontrol sebelumnya, berikutnya, dan jeda saat ada beberapa banner. Putar otomatis berhenti saat fokus, hover, jeda, atau preferensi gerak berkurang. | [Beranda](../../resources/js/pages/welcome.tsx#L107) |
| Detail produk | Galeri dengan thumbnail dan keadaan tanpa gambar, warna tersedia atau habis, harga diskon, kuantitas, pesan stok keranjang, dan pengiriman form berjalan. | [Detail](../../resources/js/pages/customer/products/detail-product.tsx) |
| Tabel admin | Batas dan bagian judul bersama, paginasi, ukuran halaman, badge status/aktif, thumbnail tanpa foto, dan baris kosong. | [Katalog admin](../../resources/js/pages/admin/catalog/shared.tsx) · [Paginasi](../../resources/js/pages/admin/pagination.tsx) |
| Penjualan dan pemasaran | Badge pembayaran/pesanan/pengiriman dan tanda sudah dibaca. Gunakan teks status bersama warna. | [Penjualan](../../resources/js/pages/admin/sales/shared.tsx) · [Pemasaran](../../resources/js/pages/admin/marketing/shared.tsx) |
| Umpan balik | Pola kesalahan per bidang, toast Sonner, kontrol nonaktif saat mengirim, dan dialog konfirmasi pada tindakan yang memerlukannya. | [Primitif UI](../../resources/js/components/ui) · [Pesan flash](../../resources/js/hooks/use-flash-toast.ts) |

Lucide menyediakan ikon navigasi dan kontrol. Radix menyediakan primitif dialog, menu, tooltip, dan pemilih. Foto stok tumbler untuk beranda, kategori, akun, kontak, dan kebijakan disajikan sebagai WebP lokal. Beranda punya crop desktop dan seluler. Konten kelolaan admin mengambil gambar dari backend. Peta alamat memakai Leaflet. [Dependensi](../../package.json) · [Aset toko](../../public/img/tumbler) · [Kredit foto dan lisensi](../../public/img/tumbler/products/credits.txt) · [Peta alamat](../../resources/js/pages/customer/manage-address/manage-address.tsx)

## Aksesibilitas dan selisih yang tercatat

Storefront memiliki tautan lompat ke `#shop-main`, fokus merah di permukaan terang, dan label pada kontrol ikon utama. Carousel, overlay, dan panel mengikuti preferensi gerak berkurang. Beberapa kontrol sekunder seperti wishlist katalog berukuran 34 px pada tablet. Uji urutan Tab, Escape, pengembalian fokus, dan area sentuh 44 × 44 px untuk tindakan utama sesuai [rancangan](../../design.md#aksesibilitas). [Shell toko](../../resources/js/layouts/shop-layout.tsx) · [CSS](../../resources/css/app.css)

| Pasangan solid dari sumber | Rasio luminans relatif | Implikasi terhadap target |
| --- | ---: | --- |
| Putih `#FFFFFF` / oranye `#F58220` | 2,59:1 | Di bawah 4,5:1 untuk teks biasa dan 3:1 untuk teks besar. Panel admin memakai merah Tumbler. |

Rasio dihitung dari nilai sRGB sumber dengan rumus `(Lterang + 0,05) / (Lgelap + 0,05)`. [Nilai global](../../resources/css/app.css#L84)

Navbar, footer, autentikasi, admin, dan ikon tab memakai logo Kenkay Drinkware. Beberapa label detail dan akun memakai bahasa Inggris. [Logo](../../public/img/icon.jpg) · [Komponen logo](../../resources/js/components/app-logo.tsx) · [Ikon tab](../../resources/views/app.blade.php#L15)

## Pemeriksaan visual

Bandingkan beranda, katalog, detail, dan shell pada 390 × 844, 768 × 1024, serta 1440 × 900. Periksa menu, filter, keranjang, harga, pembungkusan nama panjang, gambar, dan fokus. Uji stok tersedia, habis, dan perubahan stok pada fixture. Kombinasi kapasitas × warna tanpa SKU masuk skenario penerimaan saat pemilih Tumbler diterapkan. [Matriks desain](../../design.md#acuan-visual-dan-verifikasi)

Periksa perubahan visual melalui server pengembangan Vite atau build yang sesuai dengan versi sumber yang diuji. Riwayat pemeriksaan tersedia di [changelog](../../CHANGELOG.md).
