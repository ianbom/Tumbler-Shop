# Desain admin Kenkay

Panel ini adalah demo frontend berbahasa Inggris untuk admin yang sudah masuk. Gunakan [Shadcn E-commerce Dashboard](https://react-ecommerce-dashboard.shadcnadmin.com/) dalam tema terang sebagai acuan tata letak, interaksi, dan kepadatan informasi. Gunakan logo Kenkay dan warna di bawah. Hilangkan pemilih tema dan promosi unduhan template.

## Navigasi dan halaman

[Layout persisten](../../../resources/js/layouts/admin-layout.tsx) membungkus setiap [halaman admin](../../../resources/js/pages/admin). Gunakan satu berkas TSX per halaman dan fungsi rute Wayfinder untuk navigasi Inertia. Semua URL berikut memakai awalan `/admin/`. Akar panel mengarah ke `dashboard`.

| URL | Isi dan interaksi utama |
| --- | --- |
| [dashboard](../../../resources/js/pages/admin/dashboard.tsx) | Periode, ekspor, metrik, target, tren, negara, riwayat, produk terlaris, ulasan, peringkat toko |
| [products](../../../resources/js/pages/admin/products/index.tsx) | Ringkasan katalog, impor dan ekspor, pencarian, filter stok, tabel, panel ringkasan produk |
| [products/create](../../../resources/js/pages/admin/products/create.tsx) | Form produk, pratinjau gambar, harga, opsi, draft dan publikasi lokal |
| [products/{id}](../../../resources/js/pages/admin/products/show.tsx) | Galeri, informasi produk dan ulasan. Contoh `products/1` |
| [orders](../../../resources/js/pages/admin/orders/index.tsx) | Metrik, tab status, seleksi, pencarian, filter pembayaran dan ekspor |
| [orders/{id}](../../../resources/js/pages/admin/orders/show.tsx) | Item, total, kontak, catatan dan riwayat. Contoh `orders/ORD0001` |
| [filters](../../../resources/js/pages/admin/filters/index.tsx) | Katalog berdasarkan kategori dan harga, favorit, tampilan kartu dan daftar |
| [customers](../../../resources/js/pages/admin/customers/index.tsx) | Daftar, status, pencarian, tambah pelanggan dan paginasi |
| [customers/detail](../../../resources/js/pages/admin/customers/detail.tsx) | Parameter query `id` opsional, profil, aktivitas, pesanan dan loyalitas |
| [analytics](../../../resources/js/pages/admin/analytics/index.tsx) | Periode grafik kunjungan, metrik dan pelanggan terbaru |
| [messages](../../../resources/js/pages/admin/messages/index.tsx) | Percakapan lokal, pencarian, pesan dan lampiran |
| [settings](../../../resources/js/pages/admin/settings/index.tsx) | Simulasi akun, tagihan, tampilan, notifikasi, integrasi dan privasi |

Pertahankan tujuan beranda untuk tautan contoh yang kembali ke dashboard di situs acuan. Menu **My account** membuka akun asli di `/settings/profile`. Perubahan profil dan keamanan di `/settings/*` serta **Log out** berlaku pada akun asli. Jangan masukkan kata sandi asli ke formulir demo.

## Token visual

[CSS admin](../../../resources/css/admin.css) diimpor satu kali oleh [app.css](../../../resources/css/app.css). Gunakan `.ka` untuk konten, `body:has([data-admin-layout])` untuk token yang diwarisi portal, dan kelas khusus admin untuk membatasi aturan komponen. Pertahankan tema toko dan autentikasi.

| Peran | Nilai |
| --- | --- |
| Aksi utama, fokus dan seri grafik utama | `#B91C3C` |
| Hover dan penekanan aksi utama | `#8F1730` |
| Menu aktif dan sorotan | `#FFF1F4` |
| Kartu, halaman dan teks tombol utama | `#FFFFFF` |
| Teks utama dan sekunder | `#261B20`, `#71565D` |
| Garis kontrol | `#9D6C78` |
| Permukaan lembut dan garis pemisah | `#F8F2F4`, `#F1E6E9` |

Gunakan DM Sans lokal dengan bobot 400–700. Judul halaman 24/32 px, judul kartu 16/24 px, isi dan kontrol 14/20 px. Gunakan ikon Lucide. Label teks harus tetap menjelaskan status tanpa mengandalkan warna. Sediakan nama aksesibel untuk tombol ikon, indikator fokus 2 px, Escape dan pemulihan fokus pada dialog.

## Geometri dan pengujian

- Sidebar 256 px mulai 768 px. Bisa diciutkan menjadi 56 px. Di bawah 768 px gunakan panel modal dari kiri. Header melekat setinggi 56 px. Sembunyikan breadcrumb ketika ruang terbatas.
- Padding halaman dan jarak antarbagian 16 px. Kartu radius 26 px dengan padding standar 24 px. Tombol dan input tinggi 36 px dengan radius masing-masing 26 dan 22 px. Kepala tabel tinggi 48 px.
- Mulai 1024 px susun kartu dasbor dalam tiga kolom, laporan utama selebar dua kolom. Pada layar kecil, tumpuk bagian dan batasi gulir horizontal pada wadah tabel atau tab.
- Bandingkan setiap halaman pada lebar 390, 768, 1024, 1440 dan 1920 px. Periksa URL langsung, riwayat browser, tampilan kosong, input salah, fokus dan navigasi seluler. Target selisih geometri elemen utama maksimal 2 px. Kesesuaian penuh masih perlu verifikasi visual per elemen.

## Batas data

Gunakan [data contoh](../../../resources/js/data/admin) dan [state demo](../../../resources/js/components/admin/demo.tsx) untuk perubahan yang perlu bertahan selama navigasi di panel. Muat ulang atau keluar dari layout untuk mereset data. Filter dan dialog boleh bersifat lokal per halaman. Statistik ilustratif tidak harus merekonsiliasi isi tabel. Jangan kirim perubahan demo ke backend bisnis.

Akses memakai middleware Laravel. Detail menerima ID biasa tanpa model binding. Jangan daftarkan [rute lama](../../../routes/admin-old.php) atau impor isi `admin-old`. Jalankan `php artisan test --compact tests/Feature/AdminDemoTest.php` untuk memeriksa batas akses dan halaman aktif.
