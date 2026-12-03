# Kamus data

Skema saat seluruh migrasi `up()` pada checkout ini diterapkan ke basis data kosong. Cakupan 45 tabel dan 500 kolom, termasuk `migrations` yang dibuat Laravel. Tipe mengikuti deklarasi Blueprint dalam bentuk yang diseragamkan. Panjang string tanpa ukuran eksplisit adalah 255. `NULL` mengikuti deklarasi kolom. Tanda `—` menandakan ketiadaan default eksplisit. Daftar kunci mencakup PK, UNIQUE, dan indeks yang dideklarasikan di skema. Mesin dapat membuat indeks tambahan untuk FK. Baca [ERD](ERD.md) untuk kardinalitas dan [aturan database](DATABASE-RULES.md) untuk kondisi per driver dan batas data lama.

- [Akun dan audit](#akun-dan-audit)
- [Katalog dan stok](#katalog-dan-stok)
- [Keranjang, voucher, dan pesanan](#keranjang-voucher-dan-pesanan)
- [Pembayaran dan pengiriman](#pembayaran-dan-pengiriman)
- [Konten dan pengaturan](#konten-dan-pengaturan)
- [Infrastruktur Laravel](#infrastruktur-laravel)
- [Validasi dan nilai aplikasi](#validasi-dan-nilai-aplikasi)

## Akun dan audit

### `users`

Akun pelanggan dan admin. [Migrasi 0001-01-01 000000](../../database/migrations/0001_01_01_000000_create_users_table.php) · [Migrasi 2025-08-14 170933](../../database/migrations/2025_08_14_170933_add_two_factor_columns_to_users_table.php) · [Migrasi 2026-04-30 000000](../../database/migrations/2026_04_30_000000_add_deleted_at_to_users_table.php) · [Migrasi 2026-05-09 140100](../../database/migrations/2026_05_09_140100_add_google_id_to_users_table.php) · [Migrasi 2026-11-22 105425](../../database/migrations/2026_11_22_105425_widen_url_columns_to_text.php) · [User](../../app/Models/User.php) · [ProfileValidationRules](../../app/Concerns/ProfileValidationRules.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `name` | `varchar(255)` | Tidak | — | Nama profil pengguna. |
| `email` | `varchar(255)` | Tidak | — | Alamat email untuk identitas akun dan komunikasi. |
| `phone` | `varchar(255)` | Ya | — | Nomor telepon akun. |
| `role` | `varchar(255)` | Tidak | `'customer'` | Peran akses. Aplikasi memakai customer dan admin. |
| `avatar_url` | `text` | Ya | — | URL atau path gambar profil. |
| `is_active` | `boolean` | Tidak | `true` | Penanda akun aktif. |
| `email_verified_at` | `timestamp` | Ya | — | Waktu verifikasi email. |
| `password` | `varchar(255)` | Tidak | — | Hash kata sandi akun. |
| `remember_token` | `varchar(100)` | Ya | — | Token Laravel untuk mempertahankan autentikasi. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |
| `two_factor_secret` | `text` | Ya | — | Rahasia konfigurasi autentikasi dua faktor Fortify. |
| `two_factor_recovery_codes` | `text` | Ya | — | Kode pemulihan autentikasi dua faktor Fortify. |
| `two_factor_confirmed_at` | `timestamp` | Ya | — | Waktu konfirmasi penyiapan autentikasi dua faktor. |
| `deleted_at` | `timestamp` | Ya | — | Waktu soft delete. Nilai kosong menandakan baris belum dihapus secara lunak. |
| `google_id` | `varchar(255)` | Ya | — | ID akun Google untuk OAuth. |

PK `(id)`, UNIQUE `(email)`, UNIQUE `(google_id)`.

### `customer_addresses`

Buku alamat pelanggan yang dapat berubah setelah checkout. [Migrasi 2026-04-30 000001](../../database/migrations/2026_04_30_000001_create_customer_addresses_table.php) · [AddressService](../../app/Services/Customer/AddressService.php) · [UpsertAddressRequest](../../app/Http/Requests/Customer/UpsertAddressRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `user_id` | `bigint unsigned` | Tidak | — | ID pengguna. FK ke `users.id`. |
| `recipient_name` | `varchar(150)` | Tidak | — | Nama penerima kiriman. |
| `recipient_phone` | `varchar(30)` | Tidak | — | Nomor telepon penerima kiriman. |
| `label` | `varchar(100)` | Ya | — | Label untuk mengenali alamat di buku alamat. |
| `province` | `varchar(100)` | Tidak | — | Nama provinsi alamat. |
| `city` | `varchar(100)` | Tidak | — | Nama kota atau kabupaten alamat. |
| `district` | `varchar(100)` | Tidak | — | Nama kecamatan alamat. |
| `subdistrict` | `varchar(100)` | Ya | — | Nama kelurahan atau desa alamat. |
| `postal_code` | `varchar(20)` | Tidak | — | Kode pos alamat, disimpan sebagai teks. |
| `biteship_area_id` | `varchar(100)` | Ya | — | ID area Biteship untuk tarif atau booking. |
| `latitude` | `decimal(10,7)` | Ya | — | Lintang alamat dalam derajat. |
| `longitude` | `decimal(10,7)` | Ya | — | Bujur alamat dalam derajat. |
| `full_address` | `text` | Tidak | — | Alamat lengkap untuk pengiriman. |
| `note` | `text` | Ya | — | Catatan untuk pengiriman ke alamat. |
| `is_default` | `boolean` | Tidak | `false` | Penanda alamat utama pada buku alamat pelanggan. |
| `deleted_at` | `timestamp` | Ya | — | Waktu soft delete. Nilai kosong menandakan baris belum dihapus secara lunak. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(user_id, is_default)`, INDEX `(biteship_area_id)`.

Aksi `ON DELETE` `user_id` CASCADE.

### `notifications`

Notifikasi pelanggan dalam aplikasi. [Migrasi 2026-04-30 000019](../../database/migrations/2026_04_30_000019_create_notifications_table.php) · [NotificationService](../../app/Services/Notifications/NotificationService.php) · [AdminNotificationRequest](../../app/Http/Requests/Admin/AdminNotificationRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `user_id` | `bigint unsigned` | Tidak | — | ID pengguna. FK ke `users.id`. |
| `title` | `varchar(180)` | Tidak | — | Judul notifikasi pelanggan. |
| `message` | `text` | Tidak | — | Isi pesan yang ditampilkan. |
| `type` | `varchar(50)` | Tidak | — | Jenis notifikasi, misalnya pembaruan pesanan. |
| `reference_type` | `varchar(100)` | Ya | — | Jenis referensi logis, misalnya order. |
| `reference_id` | `bigint unsigned` | Ya | — | ID logis objek yang dirujuk. |
| `is_read` | `boolean` | Tidak | `false` | Penanda notifikasi telah dibaca. |
| `read_at` | `timestamp` | Ya | — | Waktu pengguna membaca atau menandai notifikasi. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(user_id, is_read)`, INDEX `(reference_type, reference_id)`.

Aksi `ON DELETE` `user_id` CASCADE.

### `admin_activity_logs`

Audit tindakan admin terhadap modul dan objek terkait. [Migrasi 2026-05-01 000000](../../database/migrations/2026_05_01_000000_create_admin_activity_logs_table.php) · [LogAdminActivity](../../app/Http/Middleware/LogAdminActivity.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `user_id` | `bigint unsigned` | Tidak | — | ID pengguna. FK ke `users.id`. |
| `action` | `varchar(150)` | Tidak | — | Tindakan HTTP yang dicatat oleh middleware admin. |
| `module` | `varchar(100)` | Tidak | — | Modul admin yang diambil dari rute. |
| `reference_type` | `varchar(100)` | Ya | — | Nama rute untuk tindakan audit. |
| `reference_id` | `bigint unsigned` | Ya | — | ID objek dari parameter rute jika tersedia. |
| `old_values` | `json` | Ya | — | Slot JSON nilai lama. Pengisian aktif oleh middleware belum terverifikasi. |
| `new_values` | `json` | Ya | — | Nilai dari request setelah penyaringan middleware audit. |
| `ip_address` | `varchar(45)` | Ya | — | Alamat IP terkait sesi atau permintaan. |
| `user_agent` | `text` | Ya | — | Identifikasi agen pengguna dari permintaan. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |

PK `(id)`, INDEX `(module, created_at)`, INDEX `(reference_type, reference_id)`.

Aksi `ON DELETE` `user_id` CASCADE.

## Katalog dan stok

### `categories`

Taksonomi produk yang dapat memiliki induk. [Migrasi 2026-04-30 000002](../../database/migrations/2026_04_30_000002_create_categories_table.php) · [Migrasi 2026-11-22 105425](../../database/migrations/2026_11_22_105425_widen_url_columns_to_text.php) · [CategoryRequest](../../app/Http/Requests/Admin/CategoryRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `parent_id` | `bigint unsigned` | Ya | — | Kategori induk untuk hierarki katalog. FK ke `categories.id`. |
| `name` | `varchar(150)` | Tidak | — | Nama yang ditampilkan atau digunakan untuk mengenali entri. |
| `slug` | `varchar(180)` | Tidak | — | Pengenal yang dipakai pada URL atau pencarian konten. |
| `description` | `text` | Ya | — | Deskripsi yang dapat ditampilkan. |
| `image_url` | `text` | Ya | — | URL atau path gambar. |
| `sort_order` | `integer` | Tidak | `0` | Urutan tampilan. |
| `is_active` | `boolean` | Tidak | `true` | Penanda entri aktif. |
| `deleted_at` | `timestamp` | Ya | — | Waktu soft delete. Nilai kosong menandakan baris belum dihapus secara lunak. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(slug)`, INDEX `(parent_id)`, INDEX `(slug)`, INDEX `(is_active)`.

Aksi `ON DELETE` `parent_id` SET NULL.

### `collections`

Kelompok kurasi katalog dengan masa penayangan opsional. [Migrasi 2026-04-30 000003](../../database/migrations/2026_04_30_000003_create_collections_table.php) · [Migrasi 2026-11-22 105425](../../database/migrations/2026_11_22_105425_widen_url_columns_to_text.php) · [CollectionRequest](../../app/Http/Requests/Admin/CollectionRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `name` | `varchar(150)` | Tidak | — | Nama yang ditampilkan atau digunakan untuk mengenali entri. |
| `slug` | `varchar(180)` | Tidak | — | Pengenal yang dipakai pada URL atau pencarian konten. |
| `description` | `text` | Ya | — | Deskripsi yang dapat ditampilkan. |
| `banner_desktop_url` | `text` | Ya | — | URL gambar komponen koleksi untuk layar desktop. |
| `banner_mobile_url` | `text` | Ya | — | URL gambar komponen koleksi untuk layar seluler. |
| `sort_order` | `integer` | Tidak | `0` | Urutan tampilan. |
| `is_featured` | `boolean` | Tidak | `false` | Penanda pilihan unggulan. |
| `is_active` | `boolean` | Tidak | `true` | Penanda entri aktif. |
| `starts_at` | `timestamp` | Ya | — | Awal masa aktif koleksi. |
| `ends_at` | `timestamp` | Ya | — | Akhir masa aktif koleksi. |
| `deleted_at` | `timestamp` | Ya | — | Waktu soft delete. Nilai kosong menandakan baris belum dihapus secara lunak. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(slug)`, INDEX `(slug)`, INDEX `(is_featured)`, INDEX `(is_active)`, INDEX `(starts_at)`, INDEX `(ends_at)`.

### `products`

Listing produk, dengan harga dasar dan atribut katalog warisan AxeGear. [Migrasi 2026-04-30 000004](../../database/migrations/2026_04_30_000004_create_products_table.php) · [Migrasi 2026-08-15 000001](../../database/migrations/2026_08_15_000001_remove_obsolete_banner_and_catalog_columns.php) · [Product](../../app/Models/Product.php) · [ProductRequest](../../app/Http/Requests/Admin/ProductRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `category_id` | `bigint unsigned` | Ya | — | ID kategori katalog. FK ke `categories.id`. |
| `name` | `varchar(200)` | Tidak | — | Nama listing produk. |
| `slug` | `varchar(220)` | Tidak | — | Pengenal yang dipakai pada URL atau pencarian konten. |
| `sku` | `varchar(100)` | Ya | — | Kode pengenal tingkat produk, bila tersedia. |
| `brand_name` | `varchar(150)` | Tidak | `'Axegear'` | Merek produk. Default migrasi masih Axegear. |
| `product_line` | `varchar(150)` | Ya | — | Lini produk warisan katalog. |
| `style_name` | `varchar(180)` | Ya | — | Nama gaya warisan katalog. |
| `regular_price` | `decimal(15,2)` | Tidak | — | Harga normal dalam rupiah. |
| `sale_price` | `decimal(15,2)` | Ya | — | Harga promosi dalam rupiah. |
| `short_description` | `text` | Ya | — | Ringkasan untuk kartu atau detail produk. |
| `description` | `longtext` | Ya | — | Deskripsi lengkap listing. |
| `status` | `varchar(30)` | Tidak | `'draft'` | Status publikasi produk. Form memvalidasi pilihan status. |
| `weight` | `integer` | Tidak | `0` | Berat dasar produk dalam gram. |
| `length` | `integer` | Ya | — | Panjang dasar produk dalam sentimeter. |
| `width` | `integer` | Ya | — | Lebar dasar produk dalam sentimeter. |
| `height` | `integer` | Ya | — | Tinggi dasar produk dalam sentimeter. |
| `is_featured` | `boolean` | Tidak | `false` | Penanda pilihan unggulan. |
| `is_new_arrival` | `boolean` | Tidak | `false` | Penanda produk baru. |
| `is_best_seller` | `boolean` | Tidak | `false` | Penanda produk terlaris. |
| `deleted_at` | `timestamp` | Ya | — | Waktu soft delete. Nilai kosong menandakan baris belum dihapus secara lunak. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(slug)`, UNIQUE `(sku)`, INDEX `(category_id)`, INDEX `(sku)`, INDEX `(brand_name)`, INDEX `(product_line)`, INDEX `(status)`, INDEX `(is_featured)`, INDEX `(is_new_arrival)`, INDEX `(is_best_seller)`.

Aksi `ON DELETE` `category_id` SET NULL.

### `product_variants`

SKU yang dibeli, dengan harga opsional, persediaan, dan dimensi pengiriman. [Migrasi 2026-04-30 000006](../../database/migrations/2026_04_30_000006_create_product_variants_table.php) · [Migrasi 2026-08-15 000001](../../database/migrations/2026_08_15_000001_remove_obsolete_banner_and_catalog_columns.php) · [ProductVariantRequest](../../app/Http/Requests/Admin/ProductVariantRequest.php) · [StockService](../../app/Services/Stock/StockService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `product_id` | `bigint unsigned` | Tidak | — | ID produk. FK ke `products.id`. |
| `sku` | `varchar(100)` | Tidak | — | SKU unik unit jual yang melacak stok. |
| `variant_name` | `varchar(180)` | Tidak | `'Default Title'` | Label varian yang ditampilkan. |
| `color_name` | `varchar(100)` | Ya | — | Nama warna varian. |
| `color_hex` | `varchar(20)` | Ya | — | Kode heksadesimal warna varian. |
| `size` | `varchar(100)` | Ya | — | Label ukuran warisan katalog. |
| `package_type` | `varchar(150)` | Ya | — | Label jenis kemasan warisan katalog. |
| `regular_price` | `decimal(15,2)` | Ya | — | Harga normal dalam rupiah. |
| `sale_price` | `decimal(15,2)` | Ya | — | Harga promosi dalam rupiah. |
| `stock` | `integer` | Tidak | `0` | Total stok fisik varian dalam unit. |
| `reserved_stock` | `integer` | Tidak | `0` | Jumlah unit varian yang ditahan untuk pesanan menunggu. |
| `weight` | `integer` | Ya | — | Berat per unit varian dalam gram. |
| `length` | `integer` | Ya | — | Panjang paket dalam sentimeter. |
| `width` | `integer` | Ya | — | Lebar paket dalam sentimeter. |
| `height` | `integer` | Ya | — | Tinggi paket dalam sentimeter. |
| `image_url` | `text` | Ya | — | URL atau path gambar. |
| `is_active` | `boolean` | Tidak | `true` | Penanda varian aktif dan dapat dipertimbangkan saat penjualan. |
| `deleted_at` | `timestamp` | Ya | — | Waktu soft delete. Nilai kosong menandakan baris belum dihapus secara lunak. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(sku)`, INDEX `(product_id)`, INDEX `(sku)`, INDEX `(color_name)`, INDEX `(size)`, INDEX `(package_type)`, INDEX `(is_active)`.

Aksi `ON DELETE` `product_id` CASCADE.

### `product_images`

Galeri pada tingkat produk. [Migrasi 2026-04-30 000005](../../database/migrations/2026_04_30_000005_create_product_images_table.php) · [Product](../../app/Models/Product.php) · [ProductImageService](../../app/Services/Admin/ProductImageService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `product_id` | `bigint unsigned` | Tidak | — | ID produk. FK ke `products.id`. |
| `image_url` | `text` | Tidak | — | URL atau path gambar. |
| `alt_text` | `varchar(255)` | Ya | — | Teks alternatif gambar. |
| `sort_order` | `integer` | Tidak | `0` | Urutan tampilan. |
| `is_primary` | `boolean` | Tidak | `false` | Penanda gambar utama yang dipakai pemuatan relasi produk. |
| `deleted_at` | `timestamp` | Ya | — | Waktu soft delete. Nilai kosong menandakan baris belum dihapus secara lunak. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(product_id, is_primary)`, INDEX `(product_id, sort_order)`.

Aksi `ON DELETE` `product_id` CASCADE.

### `product_collections`

Keanggotaan dan urutan produk dalam koleksi. [Migrasi 2026-06-12 125543](../../database/migrations/2026_06_12_125543_create_product_collections_table.php) · [Product](../../app/Models/Product.php) · [ProductCollection](../../app/Models/ProductCollection.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `product_id` | `bigint unsigned` | Tidak | — | ID produk. FK ke `products.id`. |
| `collection_id` | `bigint unsigned` | Tidak | — | ID koleksi yang beranggotakan produk. FK ke `collections.id`. |
| `sort_order` | `integer` | Tidak | `0` | Posisi produk dalam koleksi. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(product_id, collection_id)`, INDEX `(product_id)`, INDEX `(collection_id)`.

Aksi `ON DELETE` `product_id` CASCADE, `collection_id` CASCADE.

### `stock_logs`

Jejak perubahan jumlah stok fisik per varian. [Migrasi 2026-04-30 000007](../../database/migrations/2026_04_30_000007_create_stock_logs_table.php) · [StockLogService](../../app/Services/Stock/StockLogService.php) · [FinalizeReservedStockAction](../../app/Actions/Stock/FinalizeReservedStockAction.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `product_variant_id` | `bigint unsigned` | Tidak | — | ID varian yang dipilih. FK ke `product_variants.id`. |
| `user_id` | `bigint unsigned` | Ya | — | Akun pelaku bila log berasal dari tindakan pengguna. FK ke `users.id`. |
| `type` | `varchar(50)` | Tidak | — | Jenis perubahan, misalnya penyesuaian masuk atau keluar. |
| `quantity` | `integer` | Tidak | — | Selisih stok bertanda. Pengurangan memakai angka negatif. |
| `stock_before` | `integer` | Tidak | — | Jumlah stok fisik sebelum perubahan. |
| `stock_after` | `integer` | Tidak | — | Jumlah stok fisik setelah perubahan. |
| `reference_type` | `varchar(100)` | Ya | — | Konteks perubahan, misalnya order atau manual_adjustment. |
| `reference_id` | `bigint unsigned` | Ya | — | ID logis objek yang dirujuk. |
| `note` | `text` | Ya | — | Catatan alasan perubahan stok. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(product_variant_id)`, INDEX `(user_id)`, INDEX `(type)`, INDEX `(reference_type)`, INDEX `(reference_id)`.

Aksi `ON DELETE` `product_variant_id` CASCADE, `user_id` SET NULL.

### `wishlists`

Produk yang disimpan pengguna. [Migrasi 2026-04-30 000020](../../database/migrations/2026_04_30_000020_create_wishlists_table.php) · [Wishlist](../../app/Models/Wishlist.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `user_id` | `bigint unsigned` | Tidak | — | ID pengguna. FK ke `users.id`. |
| `product_id` | `bigint unsigned` | Tidak | — | ID produk. FK ke `products.id`. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(user_id, product_id)`.

Aksi `ON DELETE` `user_id` CASCADE, `product_id` CASCADE.

### `product_reviews`

Ulasan produk yang dapat merujuk item pembelian. [Migrasi 2026-06-12 125553](../../database/migrations/2026_06_12_125553_create_product_reviews_table.php) · [ProductReview](../../app/Models/ProductReview.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `user_id` | `bigint unsigned` | Tidak | — | ID pengguna. FK ke `users.id`. |
| `order_item_id` | `bigint unsigned` | Ya | — | ID item pesanan. FK ke `order_items.id`. |
| `product_id` | `bigint unsigned` | Tidak | — | ID produk. FK ke `products.id`. |
| `rating` | `integer` | Tidak | — | Nilai penilaian produk. |
| `title` | `varchar(150)` | Ya | — | Judul yang ditampilkan. |
| `comment` | `text` | Ya | — | Isi ulasan pembeli. |
| `is_visible` | `boolean` | Tidak | `true` | Penanda ulasan dapat ditampilkan. |
| `deleted_at` | `timestamp` | Ya | — | Waktu soft delete. Nilai kosong menandakan baris belum dihapus secara lunak. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(product_id)`, INDEX `(user_id)`, INDEX `(order_item_id)`, INDEX `(is_visible)`.

Aksi `ON DELETE` `user_id` CASCADE, `order_item_id` SET NULL, `product_id` CASCADE.

## Keranjang, voucher, dan pesanan

### `carts`

Keranjang yang terikat pada satu akun. [Migrasi 2026-04-30 000008](../../database/migrations/2026_04_30_000008_create_carts_table.php) · [CartService](../../app/Services/Customer/CartService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `user_id` | `bigint unsigned` | Tidak | — | ID pengguna. FK ke `users.id`. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(user_id)`.

Aksi `ON DELETE` `user_id` CASCADE.

### `cart_items`

Baris kuantitas SKU dan snapshot harga saat masuk atau diperbarui dalam keranjang. [Migrasi 2026-04-30 000009](../../database/migrations/2026_04_30_000009_create_cart_items_table.php) · [CartService](../../app/Services/Customer/CartService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `cart_id` | `bigint unsigned` | Tidak | — | ID keranjang induk. FK ke `carts.id`. |
| `product_id` | `bigint unsigned` | Tidak | — | ID produk. FK ke `products.id`. |
| `product_variant_id` | `bigint unsigned` | Tidak | — | ID varian yang dipilih. FK ke `product_variants.id`. |
| `quantity` | `integer` | Tidak | `1` | Jumlah unit. |
| `price_snapshot` | `decimal(15,2)` | Tidak | — | Harga per unit yang dicatat untuk baris keranjang dalam rupiah. |
| `variant_name_snapshot` | `varchar(180)` | Ya | — | Label varian yang dicatat pada baris keranjang. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(cart_id)`, INDEX `(product_id)`, INDEX `(product_variant_id)`, UNIQUE `(cart_id, product_variant_id)`.

Aksi `ON DELETE` `cart_id` CASCADE, `product_id` CASCADE, `product_variant_id` CASCADE.

### `vouchers`

Definisi diskon, periode berlaku, dan batas pemakaian. [Migrasi 2026-04-30 000010](../../database/migrations/2026_04_30_000010_create_vouchers_table.php) · [VoucherRequest](../../app/Http/Requests/Admin/VoucherRequest.php) · [CheckoutService](../../app/Services/Customer/CheckoutService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `code` | `varchar(50)` | Tidak | — | Kode voucher unik yang diketik pembeli. |
| `name` | `varchar(150)` | Tidak | — | Nama yang ditampilkan atau digunakan untuk mengenali entri. |
| `description` | `text` | Ya | — | Deskripsi yang dapat ditampilkan. |
| `discount_type` | `varchar(30)` | Tidak | — | Jenis diskon fixed atau percentage menurut validasi admin. |
| `discount_value` | `decimal(15,2)` | Tidak | — | Nominal rupiah untuk fixed atau angka persentase untuk percentage. |
| `max_discount` | `decimal(15,2)` | Ya | — | Batas nominal diskon dalam rupiah. |
| `min_order_amount` | `decimal(15,2)` | Ya | — | Minimum subtotal yang memenuhi syarat dalam rupiah. |
| `usage_limit` | `integer` | Ya | — | Batas total penggunaan yang diizinkan. |
| `used_count` | `integer` | Tidak | `0` | Jumlah pemakaian yang dicadangkan atau dipertahankan checkout. |
| `starts_at` | `timestamp` | Ya | — | Awal periode berlaku. |
| `ends_at` | `timestamp` | Ya | — | Akhir periode berlaku. |
| `is_active` | `boolean` | Tidak | `true` | Penanda entri aktif. |
| `deleted_at` | `timestamp` | Ya | — | Waktu soft delete. Nilai kosong menandakan baris belum dihapus secara lunak. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(code)`, INDEX `(is_active, starts_at, ends_at)`.

### `voucher_products`

Pemetaan voucher ke produk. Validasi checkout saat ini tidak memakai pivot ini. [Migrasi 2026-06-12 125551](../../database/migrations/2026_06_12_125551_create_voucher_products_table.php) · [Voucher](../../app/Models/Voucher.php) · [CheckoutService](../../app/Services/Customer/CheckoutService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `voucher_id` | `bigint unsigned` | Tidak | — | ID voucher yang dipakai. FK ke `vouchers.id`. |
| `product_id` | `bigint unsigned` | Tidak | — | ID produk. FK ke `products.id`. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(voucher_id, product_id)`.

Aksi `ON DELETE` `voucher_id` CASCADE, `product_id` CASCADE.

### `voucher_categories`

Pemetaan voucher ke kategori. Validasi checkout saat ini tidak memakai pivot ini. [Migrasi 2026-06-12 125552](../../database/migrations/2026_06_12_125552_create_voucher_categories_table.php) · [Voucher](../../app/Models/Voucher.php) · [CheckoutService](../../app/Services/Customer/CheckoutService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `voucher_id` | `bigint unsigned` | Tidak | — | ID voucher yang dipakai. FK ke `vouchers.id`. |
| `category_id` | `bigint unsigned` | Tidak | — | ID kategori katalog. FK ke `categories.id`. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(voucher_id, category_id)`.

Aksi `ON DELETE` `voucher_id` CASCADE, `category_id` CASCADE.

### `orders`

Pesanan checkout, nominal, status, dan penanda idempotensi atau reservasi. [Migrasi 2026-04-30 000011](../../database/migrations/2026_04_30_000011_create_orders_table.php) · [Migrasi 2026-05-06 000001](../../database/migrations/2026_05_06_000001_add_critical_flow_constraints.php) · [Migrasi 2026-05-06 000002](../../database/migrations/2026_05_06_000002_tighten_remaining_critical_constraints.php) · [Migrasi 2026-05-06 000003](../../database/migrations/2026_05_06_000003_add_high_priority_checkout_payment_columns.php) · [Order](../../app/Models/Order.php) · [CheckoutService](../../app/Services/Customer/CheckoutService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `user_id` | `bigint unsigned` | Tidak | — | ID pengguna. FK ke `users.id`. |
| `customer_address_id` | `bigint unsigned` | Ya | — | Alamat buku pelanggan yang dipilih saat checkout. Detail historis tersimpan terpisah. FK ke `customer_addresses.id`. |
| `order_number` | `varchar(100)` | Tidak | — | Nomor pesanan unik yang dipakai sebagai referensi eksternal. |
| `checkout_idempotency_key` | `varchar(100)` | Ya | — | Kunci pengulangan checkout, unik bersama pengguna bila terisi. |
| `customer_name` | `varchar(150)` | Tidak | — | Snapshot nama pembeli. |
| `customer_email` | `varchar(191)` | Tidak | — | Snapshot email pembeli. |
| `customer_phone` | `varchar(30)` | Tidak | — | Snapshot telepon pembeli. |
| `subtotal` | `decimal(15,2)` | Tidak | `0` | Jumlah sebelum biaya atau penyesuaian tingkat pesanan dalam rupiah. |
| `discount_amount` | `decimal(15,2)` | Tidak | `0` | Nominal diskon yang diterapkan dalam rupiah. |
| `shipping_cost` | `decimal(15,2)` | Tidak | `0` | Biaya kirim dalam rupiah. |
| `insurance_cost` | `decimal(15,2)` | Tidak | `0` | Biaya asuransi kiriman dalam rupiah. |
| `service_fee` | `decimal(15,2)` | Tidak | `0` | Biaya layanan dalam rupiah. |
| `grand_total` | `decimal(15,2)` | Tidak | `0` | Total akhir yang harus dibayar dalam rupiah. |
| `voucher_id` | `bigint unsigned` | Ya | — | ID voucher yang dipakai. FK ke `vouchers.id`. |
| `voucher_code` | `varchar(50)` | Ya | — | Snapshot kode voucher yang diterapkan. |
| `payment_status` | `varchar(50)` | Tidak | `'pending'` | Status pembayaran pada pesanan. |
| `order_status` | `varchar(50)` | Tidak | `'pending_payment'` | Status pemenuhan atau hasil pesanan. |
| `shipping_status` | `varchar(50)` | Tidak | `'not_created'` | Status pengiriman yang dipakai aplikasi. |
| `source_channel` | `varchar(50)` | Tidak | `'website'` | Kanal asal pesanan, default website. |
| `no_return_refund_agreed` | `boolean` | Tidak | `false` | Persetujuan ketentuan tanpa retur atau refund saat checkout. |
| `no_return_refund_agreed_at` | `timestamp` | Ya | — | Waktu pembeli menyetujui ketentuan tersebut. |
| `notes` | `text` | Ya | — | Catatan pada pesanan. |
| `paid_at` | `timestamp` | Ya | — | Waktu pembayaran tercatat berhasil. |
| `cancelled_at` | `timestamp` | Ya | — | Waktu pembatalan tercatat. |
| `expired_at` | `timestamp` | Ya | — | Waktu status kedaluwarsa dicatat. |
| `completed_at` | `timestamp` | Ya | — | Waktu pesanan ditandai selesai. |
| `stock_reserved_at` | `timestamp` | Ya | — | Waktu pesanan menahan stok. |
| `stock_released_at` | `timestamp` | Ya | — | Penanda waktu pelepasan reservasi stok. |
| `stock_finalized_at` | `timestamp` | Ya | — | Penanda waktu pengurangan stok fisik setelah pembayaran berhasil. |
| `voucher_released_at` | `timestamp` | Ya | — | Penanda waktu pengembalian pemakaian voucher. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(order_number)`, UNIQUE `(user_id, checkout_idempotency_key)`, INDEX `(order_number)`, INDEX `(payment_status)`, INDEX `(order_status)`, INDEX `(shipping_status)`, INDEX `(source_channel)`.

Aksi `ON DELETE` `user_id` RESTRICT, `customer_address_id` SET NULL, `voucher_id` SET NULL.

### `order_items`

Snapshot SKU, harga, dan data pengiriman item yang dipesan. [Migrasi 2026-04-30 000012](../../database/migrations/2026_04_30_000012_create_order_items_table.php) · [Migrasi 2026-11-22 105138](../../database/migrations/2026_11_22_105138_widen_product_image_url_on_order_items_table.php) · [OrderItem](../../app/Models/OrderItem.php) · [CheckoutService](../../app/Services/Customer/CheckoutService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `order_id` | `bigint unsigned` | Tidak | — | ID pesanan terkait. FK ke `orders.id`. |
| `product_id` | `bigint unsigned` | Ya | — | Referensi produk saat pembelian, opsional setelah penghapusan permanen. FK ke `products.id`. |
| `product_variant_id` | `bigint unsigned` | Ya | — | Referensi varian saat pembelian, opsional setelah penghapusan permanen. FK ke `product_variants.id`. |
| `product_name` | `varchar(200)` | Tidak | — | Snapshot nama produk saat transaksi. |
| `product_sku` | `varchar(100)` | Ya | — | Snapshot kode pengenal produk saat transaksi. |
| `variant_sku` | `varchar(100)` | Ya | — | Snapshot SKU varian yang dipilih. |
| `variant_name` | `varchar(180)` | Ya | — | Snapshot label varian yang dipilih. |
| `color_name` | `varchar(100)` | Ya | — | Snapshot nama warna varian. |
| `size` | `varchar(100)` | Ya | — | Snapshot label ukuran varian. |
| `package_type` | `varchar(150)` | Ya | — | Snapshot jenis kemasan varian. |
| `price` | `decimal(15,2)` | Tidak | — | Snapshot harga jual per unit dalam rupiah. |
| `quantity` | `integer` | Tidak | — | Jumlah unit. |
| `subtotal` | `decimal(15,2)` | Tidak | — | Snapshot total harga baris dalam rupiah. |
| `weight` | `integer` | Tidak | `0` | Berat total baris dalam gram. Checkout mengalikan berat varian dengan kuantitas. |
| `length` | `integer` | Ya | — | Snapshot panjang paket per unit dalam sentimeter. |
| `width` | `integer` | Ya | — | Snapshot lebar paket per unit dalam sentimeter. |
| `height` | `integer` | Ya | — | Snapshot tinggi paket per unit dalam sentimeter. |
| `product_image_url` | `text` | Ya | — | Snapshot URL gambar varian atau gambar utama produk. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(order_id)`, INDEX `(product_id)`, INDEX `(product_variant_id)`, INDEX `(variant_sku)`.

Aksi `ON DELETE` `order_id` CASCADE, `product_id` SET NULL, `product_variant_id` SET NULL.

### `order_addresses`

Snapshot alamat kirim pada saat pesanan dibuat. [Migrasi 2026-04-30 000013](../../database/migrations/2026_04_30_000013_create_order_addresses_table.php) · [OrderAddress](../../app/Models/OrderAddress.php) · [CheckoutService](../../app/Services/Customer/CheckoutService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `order_id` | `bigint unsigned` | Tidak | — | ID pesanan terkait. FK ke `orders.id`. |
| `recipient_name` | `varchar(150)` | Tidak | — | Nama penerima kiriman. |
| `recipient_phone` | `varchar(30)` | Tidak | — | Nomor telepon penerima kiriman. |
| `province` | `varchar(100)` | Tidak | — | Nama provinsi alamat. |
| `city` | `varchar(100)` | Tidak | — | Nama kota atau kabupaten alamat. |
| `district` | `varchar(100)` | Tidak | — | Nama kecamatan alamat. |
| `subdistrict` | `varchar(100)` | Ya | — | Nama kelurahan atau desa alamat. |
| `postal_code` | `varchar(20)` | Tidak | — | Kode pos alamat, disimpan sebagai teks. |
| `biteship_area_id` | `varchar(100)` | Ya | — | ID area Biteship untuk tarif atau booking. |
| `latitude` | `decimal(10,7)` | Ya | — | Lintang alamat dalam derajat. |
| `longitude` | `decimal(10,7)` | Ya | — | Bujur alamat dalam derajat. |
| `full_address` | `text` | Tidak | — | Alamat lengkap untuk pengiriman. |
| `note` | `text` | Ya | — | Snapshot catatan kirim dari alamat yang dipilih. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(order_id)`.

Aksi `ON DELETE` `order_id` CASCADE.

## Pembayaran dan pengiriman

### `payments`

Transaksi pembayaran QRIS DOKU untuk pesanan. [Migrasi 2026-04-30 000014](../../database/migrations/2026_04_30_000014_create_payments_table.php) · [Migrasi 2026-05-06 000001](../../database/migrations/2026_05_06_000001_add_critical_flow_constraints.php) · [Migrasi 2026-05-06 000003](../../database/migrations/2026_05_06_000003_add_high_priority_checkout_payment_columns.php) · [Payment](../../app/Models/Payment.php) · [CheckoutService](../../app/Services/Customer/CheckoutService.php) · [ApplyDokuPaymentStatusAction](../../app/Actions/Payments/ApplyDokuPaymentStatusAction.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `order_id` | `bigint unsigned` | Tidak | — | ID pesanan terkait. FK ke `orders.id`. |
| `payment_provider` | `varchar(50)` | Tidak | `'doku'` | Kode provider pembayaran. Default doku. |
| `payment_method` | `varchar(100)` | Tidak | `'qris'` | Metode pembayaran. Default qris. |
| `provider_reference` | `varchar(64)` | Tidak | — | Referensi unik transaksi yang menjadi nomor invoice DOKU. |
| `create_request_id` | `varchar(100)` | Tidak | — | ID permintaan pembuatan pembayaran yang unik. |
| `checkout_url` | `text` | Ya | — | URL halaman pembayaran dari provider. |
| `transaction_status` | `varchar(50)` | Tidak | `'pending'` | Status transaksi pembayaran. |
| `gross_amount` | `decimal(15,2)` | Tidak | — | Nominal yang diminta ke provider dalam rupiah pada alur saat ini. |
| `currency` | `varchar(10)` | Tidak | `'IDR'` | Kode mata uang pembayaran. Default IDR. |
| `paid_at` | `timestamp` | Ya | — | Waktu pembayaran tercatat berhasil. |
| `expired_at` | `timestamp` | Ya | — | Waktu status kedaluwarsa dicatat. |
| `raw_response` | `json` | Ya | — | Respons pembayaran provider yang disimpan untuk audit atau rekonsiliasi. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |
| `last_synced_at` | `timestamp` | Ya | — | Waktu sinkronisasi terakhir dengan provider. |
| `failure_reason` | `text` | Ya | — | Alasan kegagalan pembayaran yang dicatat aplikasi. |
| `expires_at` | `timestamp` | Ya | — | Tenggat pembayaran yang digunakan untuk sesi dan penjadwalan. |

PK `(id)`, UNIQUE `(provider_reference)`, UNIQUE `(create_request_id)`, INDEX `(order_id, transaction_status)`, UNIQUE `(order_id)`, INDEX `(expires_at)`, INDEX `(transaction_status, created_at)`, INDEX `(last_synced_at)`.

Aksi `ON DELETE` `order_id` CASCADE.

### `payment_logs`

Jejak event dan notifikasi pembayaran. [Migrasi 2026-04-30 000015](../../database/migrations/2026_04_30_000015_create_payment_logs_table.php) · [Migrasi 2026-05-06 000001](../../database/migrations/2026_05_06_000001_add_critical_flow_constraints.php) · [PaymentLog](../../app/Models/PaymentLog.php) · [DokuWebhookService](../../app/Services/Customer/DokuWebhookService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `payment_id` | `bigint unsigned` | Ya | — | ID pembayaran terkait. FK ke `payments.id`. |
| `order_id` | `bigint unsigned` | Ya | — | ID pesanan terkait. FK ke `orders.id`. |
| `provider` | `varchar(50)` | Tidak | `'doku'` | Nama provider event, default doku. |
| `notification_request_id` | `varchar(128)` | Ya | — | ID permintaan asli notifikasi DOKU. Unik bersama provider bila terisi. |
| `event_type` | `varchar(100)` | Ya | — | Jenis event log, termasuk hasil penerimaan atau penolakan notifikasi. |
| `transaction_status` | `varchar(50)` | Ya | — | Status transaksi pembayaran. |
| `payload` | `json` | Tidak | — | Payload event pembayaran yang tersimpan. Webhook memakai payload yang telah disaring. |
| `processed_at` | `timestamp` | Ya | — | Waktu event ditandai telah diproses. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |
| `payload_hash` | `varchar(64)` | Ya | — | Hash yang membedakan pengulangan identik dan konflik ID notifikasi. |

PK `(id)`, UNIQUE `(provider, notification_request_id)`, INDEX `(provider, event_type)`, INDEX `(order_id, created_at)`, INDEX `(payload_hash)`.

Aksi `ON DELETE` `payment_id` SET NULL, `order_id` SET NULL.

### `shipments`

Pengiriman dan data booking Biteship untuk pesanan. [Migrasi 2026-04-30 000016](../../database/migrations/2026_04_30_000016_create_shipments_table.php) · [Migrasi 2026-04-30 000024](../../database/migrations/2026_04_30_000024_add_label_url_to_shipments_table.php) · [Migrasi 2026-05-06 000001](../../database/migrations/2026_05_06_000001_add_critical_flow_constraints.php) · [Migrasi 2026-11-22 105425](../../database/migrations/2026_11_22_105425_widen_url_columns_to_text.php) · [Shipment](../../app/Models/Shipment.php) · [ShipmentManagementService](../../app/Services/Admin/ShipmentManagementService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `order_id` | `bigint unsigned` | Tidak | — | ID pesanan terkait. FK ke `orders.id`. |
| `shipping_provider` | `varchar(50)` | Tidak | `'biteship'` | Kode provider pengiriman. Default biteship. |
| `biteship_order_id` | `varchar(150)` | Ya | — | ID booking pengiriman dari Biteship. |
| `biteship_tracking_id` | `varchar(150)` | Ya | — | ID pelacakan dari Biteship. |
| `waybill_id` | `varchar(150)` | Ya | — | Nomor resi pengiriman. |
| `courier_company` | `varchar(100)` | Tidak | — | Kode perusahaan kurir. |
| `courier_type` | `varchar(100)` | Tidak | — | Kode layanan kurir. |
| `courier_service_name` | `varchar(150)` | Ya | — | Nama layanan kurir yang ditampilkan. |
| `delivery_type` | `varchar(50)` | Tidak | `'now'` | Jenis jadwal kirim. Default now. |
| `shipping_cost` | `decimal(15,2)` | Tidak | `0` | Biaya kirim dalam rupiah. |
| `insurance_cost` | `decimal(15,2)` | Tidak | `0` | Biaya asuransi kiriman dalam rupiah. |
| `estimated_delivery` | `varchar(100)` | Ya | — | Estimasi waktu kirim dari pilihan layanan. |
| `shipping_status` | `varchar(50)` | Tidak | `'not_created'` | Status pengiriman yang dipakai aplikasi. |
| `shipped_at` | `timestamp` | Ya | — | Waktu kiriman berangkat. |
| `delivered_at` | `timestamp` | Ya | — | Waktu kiriman sampai. |
| `cancelled_at` | `timestamp` | Ya | — | Waktu pembatalan tercatat. |
| `raw_rate_response` | `json` | Ya | — | Snapshot respons penawaran tarif. |
| `raw_order_response` | `json` | Ya | — | Respons booking atau metadata rekonsiliasi pengiriman. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |
| `label_url` | `text` | Ya | — | URL label pengiriman dari provider. |
| `creating_at` | `timestamp` | Ya | — | Waktu perpindahan ke status creating sebelum booking. |
| `last_synced_at` | `timestamp` | Ya | — | Waktu sinkronisasi terakhir dengan provider. |
| `failed_reason` | `text` | Ya | — | Alasan kegagalan booking atau pengiriman menurut aplikasi. |

PK `(id)`, INDEX `(biteship_order_id)`, INDEX `(biteship_tracking_id)`, INDEX `(waybill_id)`, INDEX `(shipping_status)`, UNIQUE `(order_id)`, UNIQUE `(biteship_order_id)`.

Aksi `ON DELETE` `order_id` CASCADE.

### `shipment_trackings`

Riwayat status pengiriman, termasuk event provider yang diterima. [Migrasi 2026-04-30 000017](../../database/migrations/2026_04_30_000017_create_shipment_trackings_table.php) · [Migrasi 2026-05-06 000004](../../database/migrations/2026_05_06_000004_add_shipment_tracking_event_guards.php) · [ShipmentTracking](../../app/Models/ShipmentTracking.php) · [ShipmentManagementService](../../app/Services/Admin/ShipmentManagementService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `shipment_id` | `bigint unsigned` | Tidak | — | ID pengiriman terkait. FK ke `shipments.id`. |
| `status` | `varchar(100)` | Tidak | — | Status pengiriman untuk satu entri riwayat. |
| `description` | `text` | Ya | — | Detail status atau pesan event. |
| `location` | `varchar(255)` | Ya | — | Lokasi yang dicantumkan pada riwayat. |
| `happened_at` | `timestamp` | Ya | — | Waktu kejadian yang disimpan pada riwayat aplikasi. |
| `raw_payload` | `json` | Ya | — | Payload webhook atau metadata event yang tersimpan pada pelacakan. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |
| `provider_happened_at` | `timestamp` | Ya | — | Waktu event menurut provider, dipakai menolak event lama. |
| `payload_hash` | `varchar(64)` | Ya | — | Hash event unik untuk deduplikasi riwayat pengiriman. |

PK `(id)`, INDEX `(shipment_id, happened_at)`, UNIQUE `(payload_hash)`, INDEX `(shipment_id, provider_happened_at)`.

Aksi `ON DELETE` `shipment_id` CASCADE.

### `biteship_webhook_logs`

Penerimaan webhook Biteship dengan atribut korelasi provider. [Migrasi 2026-04-30 000018](../../database/migrations/2026_04_30_000018_create_biteship_webhook_logs_table.php) · [Migrasi 2026-05-06 000001](../../database/migrations/2026_05_06_000001_add_critical_flow_constraints.php) · [BiteshipWebhookLog](../../app/Models/BiteshipWebhookLog.php) · [ShipmentManagementService](../../app/Services/Admin/ShipmentManagementService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `event_type` | `varchar(100)` | Ya | — | Nama atau jenis event. |
| `biteship_order_id` | `varchar(150)` | Ya | — | ID booking pengiriman dari Biteship. |
| `biteship_tracking_id` | `varchar(150)` | Ya | — | ID pelacakan dari Biteship. |
| `waybill_id` | `varchar(150)` | Ya | — | Nomor resi pengiriman. |
| `payload` | `json` | Tidak | — | Payload webhook Biteship yang diterima dan disimpan. |
| `processed_at` | `timestamp` | Ya | — | Waktu event ditandai telah diproses. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |
| `payload_hash` | `varchar(64)` | Ya | — | Hash unik badan webhook untuk deduplikasi penerimaan. |

PK `(id)`, INDEX `(event_type)`, INDEX `(biteship_order_id)`, INDEX `(biteship_tracking_id)`, INDEX `(waybill_id)`, UNIQUE `(payload_hash)`.

## Konten dan pengaturan

### `banners`

Materi promosi visual dan tujuan tombol. [Migrasi 2026-04-30 000021](../../database/migrations/2026_04_30_000021_create_banners_table.php) · [Migrasi 2026-08-15 000001](../../database/migrations/2026_08_15_000001_remove_obsolete_banner_and_catalog_columns.php) · [Migrasi 2026-11-22 105425](../../database/migrations/2026_11_22_105425_widen_url_columns_to_text.php) · [BannerRequest](../../app/Http/Requests/Admin/BannerRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `title` | `varchar(180)` | Tidak | — | Judul yang ditampilkan. |
| `subtitle` | `varchar(255)` | Ya | — | Subjudul materi promosi. |
| `image_desktop_url` | `text` | Tidak | — | URL gambar banner desktop. |
| `image_mobile_url` | `text` | Ya | — | URL gambar banner seluler bila tersedia. |
| `button_text` | `varchar(100)` | Ya | — | Teks tombol banner. |
| `button_url` | `text` | Ya | — | Tujuan tombol banner. |
| `placement` | `varchar(100)` | Tidak | `'homepage'` | Lokasi penempatan banner, default homepage. |
| `sort_order` | `integer` | Tidak | `0` | Urutan tampilan. |
| `is_active` | `boolean` | Tidak | `true` | Penanda entri aktif. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(placement, is_active, sort_order)`.

### `pages`

Halaman konten situs dengan slug dan metadata. [Migrasi 2026-04-30 000022](../../database/migrations/2026_04_30_000022_create_pages_table.php) · [PageRequest](../../app/Http/Requests/Admin/PageRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `title` | `varchar(180)` | Tidak | — | Judul yang ditampilkan. |
| `slug` | `varchar(180)` | Tidak | — | Pengenal yang dipakai pada URL atau pencarian konten. |
| `content` | `longtext` | Tidak | — | Isi halaman. |
| `type` | `varchar(100)` | Tidak | — | Kategori penggunaan halaman. |
| `meta_title` | `varchar(255)` | Ya | — | Judul metadata halaman. |
| `meta_description` | `text` | Ya | — | Deskripsi metadata halaman. |
| `is_active` | `boolean` | Tidak | `true` | Penanda entri aktif. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(slug)`, INDEX `(slug)`, INDEX `(type)`, INDEX `(is_active)`.

### `site_settings`

Pengaturan situs berpasangan kunci dan nilai. [Migrasi 2026-04-30 000023](../../database/migrations/2026_04_30_000023_create_site_settings_table.php) · [SiteSettingService](../../app/Services/Settings/SiteSettingService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `key` | `varchar(150)` | Tidak | — | Kunci pengaturan unik yang dibaca aplikasi. |
| `value` | `text` | Ya | — | Nilai pengaturan yang akan dibaca atau ditafsirkan oleh layanan. |
| `type` | `varchar(50)` | Tidak | `'string'` | Penanda tipe nilai pengaturan, default string. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(key)`.

### `new_product_pages`

Konten halaman pengenalan produk dengan hero dan bagian cerita. [Migrasi 2026-08-08 000001](../../database/migrations/2026_08_08_000001_create_new_product_pages_table.php) · [Migrasi 2026-11-22 105425](../../database/migrations/2026_11_22_105425_widen_url_columns_to_text.php) · [NewProductPageService](../../app/Services/Customer/NewProductPageService.php) · [NewProductPageRequest](../../app/Http/Requests/Admin/NewProductPageRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `name` | `varchar(180)` | Tidak | — | Nama internal halaman pengenalan produk. |
| `hero_eyebrow` | `varchar(100)` | Tidak | `'New Arrival'` | Label pendek di atas judul bagian hero. |
| `hero_title` | `varchar(255)` | Tidak | — | Judul utama di bagian hero. |
| `product_name` | `varchar(180)` | Tidak | — | Nama produk pada halaman. |
| `hero_description` | `text` | Tidak | — | Deskripsi produk pada bagian hero. |
| `price_label` | `varchar(100)` | Tidak | — | Teks harga yang ditampilkan. |
| `shop_now_text` | `varchar(100)` | Tidak | `'Shop Now'` | Label tombol menuju pembelian. |
| `shop_now_url` | `text` | Tidak | — | Tujuan tombol pembelian. |
| `specifications_text` | `varchar(100)` | Tidak | `'View Specifications'` | Label tombol spesifikasi. |
| `hero_image_url` | `text` | Tidak | — | URL gambar bagian hero. |
| `story_eyebrow` | `varchar(180)` | Tidak | — | Label pendek di atas judul bagian cerita. |
| `story_title` | `varchar(255)` | Tidak | — | Judul bagian cerita. |
| `story_body` | `longtext` | Tidak | — | Isi bagian cerita. |
| `story_image_url` | `text` | Tidak | — | URL gambar bagian cerita. |
| `gallery_heading` | `varchar(180)` | Tidak | — | Judul bagian galeri. |
| `is_active` | `boolean` | Tidak | `true` | Penanda entri aktif. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(is_active)`.

### `new_product_gallery_images`

Gambar galeri untuk halaman pengenalan produk. [Migrasi 2026-08-08 000003](../../database/migrations/2026_08_08_000003_create_new_product_gallery_images_table.php) · [Migrasi 2026-11-22 105425](../../database/migrations/2026_11_22_105425_widen_url_columns_to_text.php) · [NewProductGalleryImage](../../app/Models/NewProductGalleryImage.php) · [NewProductPageManagementService](../../app/Services/Admin/NewProductPageManagementService.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `new_product_page_id` | `bigint unsigned` | Tidak | — | ID halaman pengenalan produk. FK ke `new_product_pages.id`. |
| `image_url` | `text` | Tidak | — | URL atau path gambar. |
| `alt_text` | `varchar(255)` | Ya | — | Teks alternatif gambar. |
| `sort_order` | `integer` | Tidak | `0` | Urutan tampilan. |
| `is_active` | `boolean` | Tidak | `true` | Penanda entri aktif. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(new_product_page_id, is_active, sort_order)` bernama `new_product_gallery_page_active_sort_index`.

Aksi `ON DELETE` `new_product_page_id` CASCADE.

### `blog_articles`

Artikel blog, isi terstruktur, dan status terbit. [Migrasi 2026-08-15 000002](../../database/migrations/2026_08_15_000002_create_blog_articles_table.php) · [Migrasi 2026-11-22 105425](../../database/migrations/2026_11_22_105425_widen_url_columns_to_text.php) · [BlogArticle](../../app/Models/BlogArticle.php) · [BlogArticleRequest](../../app/Http/Requests/Admin/BlogArticleRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `title` | `varchar(255)` | Tidak | — | Judul yang ditampilkan. |
| `slug` | `varchar(255)` | Tidak | — | Pengenal yang dipakai pada URL atau pencarian konten. |
| `category` | `varchar(120)` | Tidak | — | Kategori editorial teks, tanpa FK kategori katalog. |
| `author_name` | `varchar(180)` | Tidak | `'AxeGear Editorial'` | Nama penulis artikel. |
| `excerpt` | `text` | Tidak | — | Ringkasan artikel. |
| `intro` | `longtext` | Tidak | — | Paragraf pembuka artikel. |
| `sections` | `json` | Tidak | — | Daftar JSON bagian dengan heading dan daftar paragraf. |
| `quote` | `text` | Ya | — | Kutipan opsional artikel. |
| `tips` | `json` | Ya | — | Daftar JSON tip dalam teks. |
| `conclusion` | `longtext` | Ya | — | Bagian penutup artikel. |
| `image_url` | `text` | Tidak | — | URL atau path gambar. |
| `reading_minutes` | `smallint unsigned` | Tidak | `1` | Estimasi lama membaca dalam menit. |
| `published_at` | `date` | Ya | — | Tanggal terbit artikel. |
| `is_published` | `boolean` | Tidak | `false` | Penanda artikel telah dipublikasikan. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(slug)`, INDEX `(is_published, published_at)`, INDEX `(category)`.

### `gallery_categories`

Kategori untuk galeri gambar situs. [Migrasi 2026-08-15 000003](../../database/migrations/2026_08_15_000003_create_gallery_categories_table.php) · [GalleryCategory](../../app/Models/GalleryCategory.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `name` | `varchar(120)` | Tidak | — | Nama yang ditampilkan atau digunakan untuk mengenali entri. |
| `slug` | `varchar(140)` | Tidak | — | Pengenal yang dipakai pada URL atau pencarian konten. |
| `sort_order` | `integer unsigned` | Tidak | `0` | Urutan tampilan. |
| `is_active` | `boolean` | Tidak | `true` | Penanda entri aktif. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(slug)`, INDEX `(is_active, sort_order)`.

### `gallery_images`

Gambar galeri situs, yang dapat memiliki beberapa kategori. [Migrasi 2026-08-15 000004](../../database/migrations/2026_08_15_000004_create_gallery_images_table.php) · [Migrasi 2026-11-22 105425](../../database/migrations/2026_11_22_105425_widen_url_columns_to_text.php) · [GalleryImage](../../app/Models/GalleryImage.php) · [GalleryImageRequest](../../app/Http/Requests/Admin/GalleryImageRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `image_url` | `text` | Tidak | — | URL atau path gambar. |
| `alt_text` | `varchar(255)` | Tidak | — | Teks alternatif gambar. |
| `sort_order` | `integer unsigned` | Tidak | `0` | Urutan tampilan. |
| `is_active` | `boolean` | Tidak | `true` | Penanda entri aktif. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(is_active, sort_order)`.

### `gallery_category_image`

Pemetaan banyak-ke-banyak gambar dan kategori galeri. [Migrasi 2026-08-15 000005](../../database/migrations/2026_08_15_000005_create_gallery_category_image_table.php) · [GalleryImage](../../app/Models/GalleryImage.php) · [GalleryCategory](../../app/Models/GalleryCategory.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `gallery_image_id` | `bigint unsigned` | Tidak | — | ID gambar galeri. FK ke `gallery_images.id`. |
| `gallery_category_id` | `bigint unsigned` | Tidak | — | ID kategori galeri. FK ke `gallery_categories.id`. |

PK `(gallery_image_id, gallery_category_id)`.

Aksi `ON DELETE` `gallery_image_id` CASCADE, `gallery_category_id` CASCADE.

### `email_notification`

Alamat penerima email pesanan dibayar yang dapat diaktifkan admin. [Migrasi 2026-11-12 144538](../../database/migrations/2026_11_12_144538_create_email_notification_table.php) · [ApplyDokuPaymentStatusAction](../../app/Actions/Payments/ApplyDokuPaymentStatusAction.php) · [SendPaidOrderNotificationJob](../../app/Jobs/SendPaidOrderNotificationJob.php) · [EmailNotificationRequest](../../app/Http/Requests/Admin/EmailNotificationRequest.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `email` | `varchar(254)` | Tidak | — | Alamat email penerima notifikasi yang diatur admin. |
| `is_active` | `boolean` | Tidak | `true` | Penanda penerima email diaktifkan. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, UNIQUE `(email)`.

## Infrastruktur Laravel

### `password_reset_tokens`

Penyimpanan token reset kata sandi Laravel. [Migrasi 0001-01-01 000000](../../database/migrations/0001_01_01_000000_create_users_table.php) · [auth](../../config/auth.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `email` | `varchar(255)` | Tidak | — | Email identitas akun untuk reset. PK teks tanpa FK. |
| `token` | `varchar(255)` | Tidak | — | Nilai token reset yang disimpan oleh Laravel. |
| `created_at` | `timestamp` | Ya | — | Waktu token reset diterbitkan. |

PK `(email)`.

### `sessions`

Penyimpanan sesi untuk driver database Laravel. [Migrasi 0001-01-01 000000](../../database/migrations/0001_01_01_000000_create_users_table.php) · [session](../../config/session.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `varchar(255)` | Tidak | — | ID sesi dalam format teks. |
| `user_id` | `bigint unsigned` | Ya | — | ID pengguna bila sesi terkait akun. Indeks tanpa FK. |
| `ip_address` | `varchar(45)` | Ya | — | Alamat IP terkait sesi atau permintaan. |
| `user_agent` | `text` | Ya | — | Identifikasi agen pengguna dari permintaan. |
| `payload` | `longtext` | Tidak | — | Data sesi berserialisasi. |
| `last_activity` | `integer` | Tidak | — | Waktu aktivitas sesi terakhir dalam detik Unix. |

PK `(id)`, INDEX `(user_id)`, INDEX `(last_activity)`.

### `cache`

Entri cache untuk store database Laravel. [Migrasi 0001-01-01 000001](../../database/migrations/0001_01_01_000001_create_cache_table.php) · [cache](../../config/cache.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `key` | `varchar(255)` | Tidak | — | Kunci cache. |
| `value` | `mediumtext` | Tidak | — | Nilai cache terserialisasi. |
| `expiration` | `integer` | Tidak | — | Waktu kedaluwarsa entri dalam detik Unix. |

PK `(key)`, INDEX `(expiration)`.

### `cache_locks`

Lock atomik untuk store cache database Laravel. [Migrasi 0001-01-01 000001](../../database/migrations/0001_01_01_000001_create_cache_table.php) · [cache](../../config/cache.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `key` | `varchar(255)` | Tidak | — | Kunci nama lock. |
| `owner` | `varchar(255)` | Tidak | — | Token pemilik lock. |
| `expiration` | `integer` | Tidak | — | Waktu kedaluwarsa lock dalam detik Unix. |

PK `(key)`, INDEX `(expiration)`.

### `jobs`

Antrean pekerjaan untuk driver database Laravel. [Migrasi 0001-01-01 000002](../../database/migrations/0001_01_01_000002_create_jobs_table.php) · [queue](../../config/queue.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `queue` | `varchar(255)` | Tidak | — | Nama antrean. |
| `payload` | `longtext` | Tidak | — | Data pekerjaan yang diserialisasi untuk worker. |
| `attempts` | `tinyint unsigned` | Tidak | — | Jumlah percobaan pemrosesan. |
| `reserved_at` | `integer unsigned` | Ya | — | Waktu worker mencadangkan pekerjaan dalam detik Unix. |
| `available_at` | `integer unsigned` | Tidak | — | Waktu pekerjaan mulai tersedia dalam detik Unix. |
| `created_at` | `integer unsigned` | Tidak | — | Waktu pekerjaan masuk antrean dalam detik Unix. |

PK `(id)`, INDEX `(queue)`.

### `job_batches`

Progres dan metadata batch pekerjaan Laravel. [Migrasi 0001-01-01 000002](../../database/migrations/0001_01_01_000002_create_jobs_table.php) · [queue](../../config/queue.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `varchar(255)` | Tidak | — | ID batch pekerjaan dalam format teks. |
| `name` | `varchar(255)` | Tidak | — | Nama batch. |
| `total_jobs` | `integer` | Tidak | — | Jumlah pekerjaan dalam batch. |
| `pending_jobs` | `integer` | Tidak | — | Jumlah pekerjaan batch yang masih menunggu. |
| `failed_jobs` | `integer` | Tidak | — | Jumlah pekerjaan batch yang gagal. |
| `failed_job_ids` | `longtext` | Tidak | — | Daftar ID pekerjaan gagal dalam representasi framework. |
| `options` | `mediumtext` | Ya | — | Opsi batch yang diserialisasi. |
| `cancelled_at` | `integer` | Ya | — | Waktu pembatalan batch dalam detik Unix. |
| `created_at` | `integer` | Tidak | — | Waktu pembuatan batch dalam detik Unix. |
| `finished_at` | `integer` | Ya | — | Waktu penyelesaian batch dalam detik Unix. |

PK `(id)`.

### `failed_jobs`

Rekaman pekerjaan antrean yang gagal. [Migrasi 0001-01-01 000002](../../database/migrations/0001_01_01_000002_create_jobs_table.php) · [queue](../../config/queue.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `uuid` | `varchar(255)` | Tidak | — | UUID pekerjaan yang gagal. |
| `connection` | `text` | Tidak | — | Nama koneksi antrean. |
| `queue` | `text` | Tidak | — | Nama antrean pekerjaan gagal. |
| `payload` | `longtext` | Tidak | — | Data pekerjaan gagal yang diserialisasi. |
| `exception` | `longtext` | Tidak | — | Jejak exception yang direkam. |
| `failed_at` | `timestamp` | Tidak | `CURRENT_TIMESTAMP` | Waktu kegagalan pekerjaan. |

PK `(id)`, UNIQUE `(uuid)`.

### `personal_access_tokens`

Penyimpanan personal access token Sanctum dengan pemilik polimorfik. [Migrasi 2026-05-02 153538](../../database/migrations/2026_05_02_153538_create_personal_access_tokens_table.php) · [sanctum](../../config/sanctum.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `bigint unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `tokenable_type` | `varchar(255)` | Tidak | — | Tipe model pemilik token sesuai relasi polimorfik Sanctum. |
| `tokenable_id` | `bigint unsigned` | Tidak | — | ID model pemilik token sesuai relasi polimorfik Sanctum. |
| `name` | `text` | Tidak | — | Label token. |
| `token` | `varchar(64)` | Tidak | — | Hash token yang disimpan oleh Sanctum. |
| `abilities` | `text` | Ya | — | Daftar kemampuan token dalam representasi Sanctum. |
| `last_used_at` | `timestamp` | Ya | — | Waktu token akses terakhir dipakai. |
| `expires_at` | `timestamp` | Ya | — | Waktu kedaluwarsa token personal. |
| `created_at` | `timestamp` | Ya | — | Waktu pembuatan baris. |
| `updated_at` | `timestamp` | Ya | — | Waktu pembaruan terakhir baris. |

PK `(id)`, INDEX `(tokenable_type, tokenable_id)`, UNIQUE `(token)`, INDEX `(expires_at)`.

### `migrations`

Ledger nama dan batch migrasi yang dibuat oleh framework Laravel. [Kode pembuat ledger di Laravel](https://github.com/laravel/framework/blob/13.x/src/Illuminate/Database/Migrations/DatabaseMigrationRepository.php) · [database](../../config/database.php)

| Kolom | Tipe deklaratif | NULL | Default | Fungsi |
|---|---|---|---|---|
| `id` | `integer unsigned` | Tidak | — | Identitas baris. Bertambah otomatis. |
| `migration` | `varchar(255)` | Tidak | — | Nama berkas migrasi tanpa ekstensi. |
| `batch` | `integer` | Tidak | — | Nomor batch eksekusi Laravel. |

PK `(id)`.

## Validasi dan nilai aplikasi

Tipe, panjang, `NULL`, default, PK, FK dan UNIQUE pada tabel di atas adalah kontrak skema per kolom. Ringkasan ini menambahkan pembatas di batas input atau penulis untuk kolom yang memiliki aturan bisnis. Kolom internal menggunakan penulis yang disebut pada tabelnya. Nilai domain di luar bukti tersebut berstatus `UNKNOWN`.

| Tabel dan kolom | Validasi atau nilai tambahan | Rujukan |
| --- | --- | --- |
| `users.name`, `email`, `phone`, `avatar_url`, `password`, `role`, `is_active` | Profil memakai batas dan format identitas dari `ProfileValidationRules`. Registrasi mengisi role `customer`. Pengelolaan admin memakai request terpisah dan menghasilkan role `admin`. Kolom `password` menyimpan hash. | [Profil](../../app/Concerns/ProfileValidationRules.php) · [Registrasi](../../app/Actions/Fortify/CreateNewUser.php) · [Admin](../../app/Http/Requests/Admin/StoreAdminUserRequest.php) |
| `customer_addresses.recipient_name`, `recipient_phone`, `province`, `city`, `district`, `biteship_area_id`, `full_address` | Form pelanggan mewajibkan nilai. Batas teks masing-masing 150, 30, 100, 100, 100, 100, dan 5.000 karakter. `postal_code` wajib dengan `max:20`. Koordinat opsional pada rentang `-90..90` dan `-180..180`. | [Form pelanggan](../../app/Http/Requests/Customer/UpsertAddressRequest.php) · [Form admin](../../app/Http/Requests/Admin/CustomerAddressRequest.php) |
| `products.category_id`, `name`, `slug`, `sku`, `status`, `regular_price`, `sale_price`, `weight`, `length`, `width`, `height` | Kategori harus ada jika disertakan. Nama dan slug wajib. Slug unik. SKU nullable dan unik jika terisi. Status `draft`, `published`, `archived`. Harga reguler dan dimensi produk non-negatif. Harga promo tidak melebihi harga reguler di form produk. | [Form produk](../../app/Http/Requests/Admin/ProductRequest.php) |
| `product_variants.product_id`, `sku`, `color_hex`, `weight`, `length`, `width`, `height`, `stock`, `reserved_stock` | Form varian mandiri memerlukan produk yang ada, SKU unik, dan validasi hex bila diisi. Varian aktif membutuhkan semua dimensi minimal satu pada form mandiri. `0 ≤ reserved_stock ≤ stock`. Checkout memerlukan seluruh dimensi varian minimal satu. Import serta form produk gabungan punya validasi masing-masing. | [Form varian](../../app/Http/Requests/Admin/ProductVariantRequest.php) · [Form gabungan](../../app/Http/Requests/Admin/ProductRequest.php) · [Checkout](../../app/Services/Customer/CheckoutService.php) |
| `product_images.image_url`, `alt_text`, `sort_order`, `is_primary` | URL input form produk bukan URL `blob:` dan maksimum 255 karakter pada jalur itu, meski kolom fisik sudah diperluas. `sort_order` opsional dan non-negatif. Penanda gambar utama dipilih melalui layanan katalog. | [Form produk](../../app/Http/Requests/Admin/ProductRequest.php) · [Layanan produk](../../app/Services/Admin/ProductManagementService.php) |
| `cart_items.quantity`; `stock_logs.type`, `quantity` | Mutasi keranjang membatasi jumlah menurut stok jual. Penulis log mencatat perubahan dan jenis operasi stok. Penyesuaian admin memvalidasi jenis serta jumlah. | [Kuantitas](../../app/Http/Requests/Customer/UpdateCartItemQuantityRequest.php) · [Keranjang](../../app/Services/Customer/CartService.php) · [Penyesuaian](../../app/Http/Requests/Admin/StockAdjustmentRequest.php) |
| `vouchers.discount_type`, `discount_value`, `max_discount`, `min_order_amount`, `usage_limit`, `starts_at`, `ends_at` | `fixed` atau `percentage`. Nilai, plafon, dan minimum non-negatif. Persen maksimal 100. Batas pemakaian jika ada minimal satu. Akhir tidak mendahului awal. | [Form voucher](../../app/Http/Requests/Admin/VoucherRequest.php) · [Checkout](../../app/Services/Customer/CheckoutService.php) |
| `orders.customer_address_id`, `checkout_idempotency_key`, `no_return_refund_agreed`, `payment_status`, `order_status`, `shipping_status` | Alamat yang dipilih harus milik pembeli. Request menerima kunci idempotensi dan persetujuan ketentuan sesuai validasi checkout. Nilai status dan transisi tercantum pada aturan bisnis. | [Form checkout](../../app/Http/Requests/Customer/PlaceOrderRequest.php) · [Aturan bisnis](../product/BUSINESS-RULES.md#arti-status-dan-batasnya) |
| `payments.payment_method`, `transaction_status`; `shipments.shipping_status` | Checkout hanya menerima `qris`. `transaction_status` memakai `pending`, `success`, `expired`, `failed` sesuai jalur pembayaran. Status pengiriman mengikuti enum dan transisi service, dengan CHECK bersyarat sesuai driver. | [DOKU](../../app/Services/Integrations/DokuService.php) · [Penerapan status](../../app/Actions/Payments/ApplyDokuPaymentStatusAction.php) · [Aturan database](DATABASE-RULES.md#driver-dan-constraint) |
| `categories`, `collections`, `banners`, `pages`, `blog_articles`, `gallery_images`, `new_product_pages`, `email_notification` | Validasi form mengatur nilai input seperti nama, status, urutan, slug, media, dan tampilan per modul. Daftar persis field wajib, panjang, serta opsi berada pada Form Request. | [Kategori](../../app/Http/Requests/Admin/CategoryRequest.php) · [Koleksi](../../app/Http/Requests/Admin/CollectionRequest.php) · [Banner](../../app/Http/Requests/Admin/BannerRequest.php) · [Halaman](../../app/Http/Requests/Admin/PageRequest.php) · [Artikel](../../app/Http/Requests/Admin/BlogArticleRequest.php) · [Galeri](../../app/Http/Requests/Admin/GalleryImageRequest.php) · [Produk baru](../../app/Http/Requests/Admin/NewProductPageRequest.php) · [Penerima email](../../app/Http/Requests/Admin/EmailNotificationRequest.php) |
