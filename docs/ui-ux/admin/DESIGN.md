# Desain admin Kenkay

Panel berbahasa Inggris ini memerlukan akun admin aktif. Modul produk membaca dan menyimpan data toko melalui Laravel. Dashboard, daftar kategori, daftar dan detail pesanan membaca database. Modul pelanggan membaca dan menyimpan akun pelanggan melalui Laravel. Penerima email pesanan dibayar tersimpan di database. Settings menyimpan profil admin dan pengaturan situs. Voucher tersimpan di database. Modul bisnis lain masih berupa demo. Gunakan [Shadcn E-commerce Dashboard](https://react-ecommerce-dashboard.shadcnadmin.com/) dalam tema terang sebagai acuan tata letak, interaksi, dan kepadatan informasi. Gunakan logo Kenkay dan warna di bawah. Hilangkan pemilih tema dan promosi unduhan template.

## Navigasi dan halaman

[Layout persisten](../../../resources/js/layouts/admin-layout.tsx) membungkus setiap [halaman admin](../../../resources/js/pages/admin). Gunakan satu berkas TSX per halaman dan fungsi rute Wayfinder untuk navigasi Inertia. Semua URL berikut memakai awalan `/admin/`. Akar panel mengarah ke `dashboard`.

| URL | Isi dan interaksi utama |
| --- | --- |
| [dashboard](../../../resources/js/pages/admin/dashboard.tsx) | Periode awal All Time sampai hari ini, rentang khusus dapat direset lewat All Time. Recent Orders dan Low Stock tanpa menu titik tiga. Dashboard menampilkan metrik IDR, grafik pendapatan atau jumlah pesanan, Order Status (Paid, Process, Shipped, Delivered, Completed, Cancelled), pesanan terbaru dengan badge status, stok varian saat ini (≤5), varian terlaris |
| [banners](../../../resources/js/pages/admin/banners/index.tsx) | Configuration memuat daftar banner tanpa kartu KPI dengan pencarian, filter status dan modal buat serta edit seperti Vouchers. Judul, gambar bersama maksimal 4 MB, URL tombol opsional, posisi dan status. |
| [products](../../../resources/js/pages/admin/products/index.tsx) | Ringkasan katalog, pencarian nama/SKU/kategori, filter stok, tabel, menu berikon Edit, Detail, Publish atau Archive, dan Delete. Checkbox menyediakan Publish, Archive dan Delete untuk pilihan di halaman aktif. Publish melewati produk terbit dan membatalkan seluruh perubahan jika validasi gagal. |
| [product-variants](../../../resources/js/pages/admin/product-variants/index.tsx) | Satu baris per SKU, pencarian nama produk, SKU produk atau varian, warna dan kapasitas, filter stok dan status aktif, pengurutan, paginasi, Detail dan Edit |
| [vouchers](../../../resources/js/pages/admin/vouchers/index.tsx) | Komponen daftar produk, empat kartu ringkasan, pencarian kode atau nama, filter jenis diskon dan status, pengurutan dan paginasi. Modal Create Voucher, Edit Voucher dan konfirmasi penghapusan. |
| [categories](../../../resources/js/pages/admin/categories/index.tsx) | Daftar kategori memakai komponen daftar produk tanpa kartu KPI. Pencarian nama atau slug, tab aktif, nonaktif dan kosong, pengurutan serta paginasi. Jumlah produk hanya menghitung produk langsung yang belum dihapus. Create Category dan ikon pensil pada kolom Action membuka modal tambah dan edit. Nama kategori membuka daftar produk dengan filter kategori. |
| [products/create](../../../resources/js/pages/admin/products/create.tsx) | Form produk, gambar, harga, varian, draft dan publikasi. Slug otomatis dibuat dari nama produk, memakai akhiran angka bila sudah digunakan dan tetap saat nama diubah. Varian berbagi slug produk. SKU produk dan varian diisi manual. Form buat dan edit memakai [editor Tiptap](../../../resources/js/components/admin/products/description-editor.tsx) dengan heading, format teks, daftar, kutipan, tautan HTTP/HTTPS, garis pemisah, undo dan redo. Storefront hanya merender tag yang diizinkan. |
| [products/{id}](../../../resources/js/pages/admin/products/show.tsx) | Produk terbit membuka `/detail?product={slug}`. Draft dan Archive tetap menampilkan galeri, informasi produk, varian, riwayat pesanan dan log stok di admin. |
| [products/{id}/edit](../../../resources/js/pages/admin/products/edit.tsx) | Edit produk dan varian melalui [form bersama](../../../resources/js/components/admin/products/product-form.tsx) |
| [orders](../../../resources/js/pages/admin/orders/index.tsx) | Kartu memakai periode bawaan tujuh hari. Tab All, Completed, Pending (pending_payment), Cancelled dan dropdown seluruh status memakai order_status. Cari nomor atau nama produk, urutkan lewat judul kolom, buka detail lewat nomor atau produk. Date memakai format 11 Nov 2026. Price adalah total akhir, Amount jumlah unit. Badge konsisten dengan detail. Ekspor CSV tetap tersedia di backend. |
| [flash-sales](../../../resources/js/pages/admin/flash-sales/index.tsx) | Grup Sales. Tabel tanpa kartu statistik. Modal tambah dan edit menampilkan foto, nama dan SKU produk. Konfirmasi sebelum mengeluarkan produk dari Flash Sale. |
| [email-notifications](../../../resources/js/pages/admin/email-notifications/index.tsx) | Tabel penerima email pesanan dibayar tanpa kartu statistik. Pencarian, filter aktif, pengurutan dan paginasi. Tambah dan edit di modal, hapus dengan konfirmasi. |
| [orders/{id}](../../../resources/js/pages/admin/orders/show.tsx) | Snapshot item, total, kontak, catatan dan riwayat pesanan berdasarkan ID database. Satu badge status pesanan di samping Order ID. Tanggal pesanan memakai format 16 December 2026. Nilai diskon berwarna merah dan nomor telepon memakai ikon. Timeline horizontal Paid, Process, Shipped, Delivered, Completed memakai waktu aktual. Silang merah menandai tahap terakhir saat pesanan atau pengiriman dibatalkan. Pembatalan sebelum pembayaran ditandai di Paid tanpa menganggap pembayaran berhasil. |
| [filters](../../../resources/js/pages/admin/filters/index.tsx) | Katalog berdasarkan kategori dan harga, favorit, tampilan kartu dan daftar |
| [customers](../../../resources/js/pages/admin/customers/index.tsx) | Total, aktif dan baru dalam 30 hari terakhir. Pencarian nama, email atau telepon, filter status, urutan, paginasi, tambah akun dan perubahan status. |
| [customers/detail](../../../resources/js/pages/admin/customers/detail.tsx) | Parameter `id` wajib. Profil, foto, alamat, 20 pesanan terbaru, wishlist dan 20 notifikasi terbaru. Total belanja dan rata-rata memakai pesanan berbayar. Send Email membuka aplikasi email. |
| [analytics](../../../resources/js/pages/admin/analytics/index.tsx) | Sembilan tab analisis dengan filter, pembanding, ekspor CSV, grafik interaktif, heatmap dan peta wilayah. Label sumber membedakan transaksi demo dan live. |
| [messages](../../../resources/js/pages/admin/messages/index.tsx) | Percakapan lokal, pencarian, pesan dan lampiran |
| [settings](../../../resources/js/pages/admin/settings/index.tsx) | Account Settings, Store Settings, Payment Settings dan Shipping Settings |

Di Settings, pertahankan tombol **Save Changes** di kanan judul, tab horizontal dan baris label serta kontrol. Account Settings mengubah akun sesi. Profil dan kata sandi memakai susunan baris vertikal tanpa kontrol foto. Kartu Security dan Delete Account tersusun ke bawah. Kelola autentikasi dua faktor, kode pemulihan dan penghapusan akun di tab yang sama. Tiga tab lainnya mengubah data toko yang dipakai bersama. Shipping Settings mencari wilayah melalui Biteship setelah lima digit kode pos. Tawarkan pilihan untuk hasil ganda dan input manual jika pencarian gagal. Klik peta Leaflet atau geser penanda untuk menentukan lokasi penjemputan.

Kolom Status pada Categories, Vouchers dan Product Variants memakai badge hijau untuk Active dan merah untuk Inactive.

Sidebar mengelompokkan navigasi dalam Overview, Sales, Catalog dan Configuration. Configuration menempati dasar sidebar dan dapat digulir pada layar pendek. Header berisi tombol sidebar, breadcrumb dan menu akun. Menu **My account** membuka akun asli di `/admin/settings`. Perubahan profil dan keamanan serta **Log out** berlaku pada akun asli. Jangan masukkan kata sandi asli ke formulir demo.

## Dashboard

[Dashboard Laravel](../../../app/Services/AdminDashboardService.php) memakai waktu UTC. Rentang awal mencakup hari ini dan 27 hari sebelumnya. Parameter `date_from` dan `date_to` memakai format YYYY-MM-DD, wajib berpasangan, inklusif, berurutan dan paling lambat hari ini. Grafik harian mengisi tanggal tanpa aktivitas dengan nol untuk rentang hingga 366 hari. Rentang lebih panjang hanya memuat hari dengan aktivitas.

Jumlah pesanan, distribusi status dan lima pesanan terbaru mengikuti tanggal pembuatan pesanan. Best Selling Products menampilkan nama, kapasitas dan warna tanpa SKU atau menu tambahan. Pendapatan adalah jumlah `grand_total` pesanan berstatus pembayaran `paid` berdasarkan `paid_at`. Rata-rata memakai jumlah pesanan berbayar. Unit terjual dan lima varian terlaris memakai kuantitas dan subtotal item dari snapshot pesanan, sehingga omzet item dapat berbeda dari pembayaran termasuk ongkir dan diskon.

Low Stock menampilkan hingga lima varian aktif dari produk terbit dengan stok tersedia paling sedikit, termasuk nol hingga lima unit. Stok memakai data saat ini dan tidak mengikuti periode penjualan.

## Daftar produk

[Layanan produk](../../../app/Services/Admin/ProductManagementService.php) menghitung Total Product dan Total Product Variant dari produk yang belum dihapus, termasuk draft dan arsip. Stock Items menjumlahkan stok tersedia setiap SKU aktif setelah dikurangi reservasi, minimal nol per SKU. Item Sales menjumlahkan kuantitas dalam pesanan dengan `payment_status=paid`. Angka pendamping menunjukkan produk terbit, varian aktif, unit reservasi dan jumlah pesanan dibayar.

Kolom berurutan dari kotak centang, Product, SKU, Stock, Category, Price, Status, Created hingga Action. Status publikasi Archive, Draft dan Publish memetakan `archived`, `draft` dan `published`. Filter stok berlaku pada jumlah tersedia per produk. Stok 0 masuk Out of Stock, 1–5 Low Stock dan 6 ke atas In Stock. Pencarian mencakup nama, kategori, SKU produk dan SKU varian. Harga memakai harga katalog efektif terendah dalam rupiah.

Badge Publish berwarna hijau, Draft kuning dan Archive abu-abu. Archive menarik produk dari toko. Menu baris produk arsip mengganti Archive dengan Publish. Publikasi ulang memerlukan konfirmasi dan validasi kelayakan produk. Delete memakai soft delete. Produk yang pernah dipesan atau masih memiliki reservasi diarsipkan saat dihapus. Aksi massal meminta konfirmasi dan berjalan dalam satu transaksi. Perubahan bertahan setelah muat ulang.

## Daftar varian

[Daftar varian](../../../resources/js/pages/admin/product-variants/index.tsx) memakai [komponen daftar produk](../../../resources/js/components/admin/products/catalog-list.tsx). Kartu merangkum semua varian dari produk yang belum dihapus, stok fisik, stok reservasi dan stok tersedia. Filter serta pencarian membatasi baris tabel. Tabel hanya menampilkan stok fisik. Badge hijau (Active) dan merah (Inactive) mengikuti status SKU, terpisah dari status publikasi produk.

Stok tersedia varian aktif adalah stok fisik dikurangi reservasi, minimal nol. Varian nonaktif memiliki stok tersedia nol. Batas Low Stock berlaku per SKU. Harga memakai harga diskon jika lebih rendah dari harga normal. Detail dan Edit membuka baris atau formulir varian pada produk induk. Daftar ini tidak menyediakan aksi massal produk.

## Token visual

[CSS admin](../../../resources/css/admin.css) diimpor satu kali oleh [app.css](../../../resources/css/app.css). Gunakan `.ka` untuk konten, `body:has([data-admin-layout])` untuk token yang diwarisi portal, dan kelas khusus admin untuk membatasi aturan komponen. Pertahankan tema toko dan autentikasi.

Seluruh halaman `/admin/*` mengikuti palet terang situs acuan, termasuk sidebar, menu dan dialog. Pertahankan logo Kenkay. Warna netral memakai OKLCH dengan kroma nol.

| Peran | Warna |
| --- | --- |
| Halaman dan kartu | Putih |
| Teks utama dan sekunder | Kecerahan 14,5% dan 55,6% |
| Tombol utama dan teksnya | Kecerahan 20,5% dan 98,5% |
| Garis kontrol dan fokus | Kecerahan 92,2% dan 70,8% |
| Permukaan lembut dan sidebar | Kecerahan 97% dan 98,5% |
| Sales Report dan Sales History | `hsl(217 91% 60%)` dan `rgb(82 105 224)` |
| Store traffic | Gradasi dari `#F59E0B` melalui jingga, merah muda dan ungu ke `#6366F1` |

Gunakan [DM Sans variabel lokal](../../../resources/fonts/dm-sans/dm-sans.woff2) dari [Google Fonts](https://fonts.gstatic.com/s/dmsans/v17/rP2Hp2ywxg089UriCZOIHQ.woff2) dengan [lisensi OFL](../../../public/fonts/dm-sans/OFL.txt). Vite menyajikan font berbobot 100–1000 dengan ukuran optis otomatis. Teks isi memakai 14/20 px berbobot 400. Menu aktif, tab, label dan tombol memakai bobot 500. Judul kartu umumnya 16/24 px berbobot 500, sedangkan judul kartu pengaturan berbobot 600. Judul halaman umumnya 24/32 px berbobot 400. Daftar produk dan pelanggan memakai bobot 600, sedangkan daftar pesanan dan formulir tambah produk memakai 700.

Gunakan ikon Lucide. Label teks harus tetap menjelaskan status tanpa mengandalkan warna. Sediakan nama aksesibel untuk tombol ikon, indikator fokus 2 px, Escape dan pemulihan fokus pada dialog.

## Geometri dan pengujian

- Sidebar 256 px mulai 768 px. Bisa diciutkan menjadi 56 px. Di bawah 768 px gunakan panel modal dari kiri. Header melekat setinggi 56 px. Sembunyikan breadcrumb ketika ruang terbatas.
- Padding halaman dan jarak antarbagian 16 px. Kartu radius 26 px dengan padding standar 24 px. Tombol dan input tinggi 36 px dengan radius masing-masing 26 dan 22 px. Kepala tabel tinggi 48 px.
- Mulai 1024 px susun kartu dasbor dalam tiga kolom, laporan utama selebar dua kolom. Pada layar kecil, tumpuk bagian dan batasi gulir horizontal pada wadah tabel atau tab.
- Bandingkan setiap halaman pada lebar 390, 768, 1024, 1440 dan 1920 px. Periksa URL langsung, riwayat browser, tampilan kosong, input salah, fokus dan navigasi seluler. Target selisih geometri elemen utama maksimal 2 px. Kesesuaian penuh masih perlu verifikasi visual per elemen.

## Batas data

Di luar dashboard dan modul produk, kategori, pesanan, penerima email, pelanggan dan Settings, gunakan [data contoh](../../../resources/js/data/admin) dan [state demo](../../../resources/js/components/admin/demo.tsx) untuk perubahan yang perlu bertahan selama navigasi di panel. Muat ulang atau keluar dari layout untuk mereset data. Filter dan dialog boleh bersifat lokal per halaman. Statistik ilustratif tidak harus merekonsiliasi isi tabel. Jangan kirim perubahan demo ke backend bisnis.

Akses memakai middleware Laravel. Detail produk dan pesanan memakai model binding. Pesanan hanya dapat dibaca dan diekspor. Jangan daftarkan [rute lama](../../../routes/admin-old.php) atau impor isi `admin-old`. Jalankan `php artisan test --compact tests/Feature/AdminDemoTest.php` untuk memeriksa batas akses dan halaman aktif.
