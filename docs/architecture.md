---
title: Arsitektur Tumbler
template: arch-spine
version: 1.0.0
category: delivery
status: draft
---

# Arsitektur Tumbler

Tumbler adalah nama kerja toko yang dikembangkan dari AxeGear. Dokumen ini mencatat batas sistem yang sudah berjalan dan kontrak varian yang dituju. Cakupan konversi dan kriteria penerimaan ada di [PRD](../prd.md). Struktur keputusan mengikuti [BMad v7.1.0 Architecture Spine](../.agents/skills/bmod-method/doc-templates/template-arch-spine.md).

## Stack dan batas sistem

Laravel 13 melayani toko dan admin dalam satu aplikasi. Rute web menghubungkan controller ke halaman Inertia 3 dan endpoint JSON untuk tindakan seperti pemilihan ongkir. Controller memakai Form Request untuk validasi input dan mendelegasikan aturan bisnis ke service atau action. Eloquent dan migrasi mengatur relasi serta penyimpanan. Rute API menerima notifikasi eksternal DOKU dan Biteship. [Manifest PHP](../composer.json) · [Rute web](../routes/web.php) · [Rute API](../routes/api.php) · [Bootstrap Laravel](../bootstrap/app.php)

React 19 dan TypeScript merender halaman Inertia dari `resources/js/pages`. `app.tsx` memilih layout admin, autentikasi, atau pengaturan berdasarkan nama halaman. Layout toko memakai `ShopLayout` untuk navigasi, konten, dan footer. Ini struktur awal dari AxeGear untuk adaptasi visual Tumbler. Props bersama seperti pengguna, jumlah isi keranjang, dan koleksi unggulan berasal dari `HandleInertiaRequests`. [Manifest frontend](../package.json) · [Entry point](../resources/js/app.tsx) · [CSS](../resources/css/app.css) · [Layout toko](../resources/js/layouts/shop-layout.tsx) · [Layout admin](../resources/js/layouts/app/app-sidebar-layout.tsx) · [Middleware Inertia](../app/Http/Middleware/HandleInertiaRequests.php)

## Keputusan dan aturan lintas fitur

### AD-1. Rute Laravel sebagai acuan frontend [berlaku]

Berlaku untuk navigasi dan formulir toko serta admin. Gunakan fungsi Wayfinder dari `@/routes` atau `@/actions` saat frontend memanggil Laravel. Ubah definisi rute atau controller di Laravel, lalu regenerasi `resources/js/actions`, `resources/js/routes`, dan `resources/js/wayfinder` lewat plugin Vite. Kontrak ini menjaga parameter rute tetap selaras saat backend berubah. [Rute web](../routes/web.php) · [Konfigurasi Vite](../vite.config.ts)

### AD-2. Satu listing, satu SKU per kombinasi kapasitas dan warna [target]

`Product` adalah listing yang memuat nama, slug, kategori, koleksi, galeri, dan harga dasar. `ProductVariant` adalah unit yang dibeli, dengan SKU unik, warna, `size`, harga opsional, gambar, stok, berat, dan dimensi paket. Admin dapat mengelola varian dari form produk dan dari halaman varian tersendiri. Keduanya menulis ke model varian yang sama. [Product](../app/Models/Product.php) · [ProductVariant](../app/Models/ProductVariant.php) · [Pengelolaan produk](../app/Services/Admin/ProductManagementService.php) · [Pengelolaan varian](../app/Services/Admin/ProductVariantService.php) · [Migrasi varian](../database/migrations/2026_04_30_000006_create_product_variants_table.php)

Pada baseline AxeGear, halaman detail menampilkan pemilih warna. Blok render `SizePicker` masih dikomentari, meski payload sudah memuat `size`. Untuk Tumbler, satu listing menawarkan beberapa kombinasi kapasitas dan warna. Gunakan `size` untuk label kapasitas seperti `500 ml`, dan petakan setiap kombinasi yang dijual ke tepat satu varian. Keunikan kombinasi merupakan kontrak target. Skema saat ini menjamin keunikan SKU. [Payload detail](../app/Services/Customer/ProductBrowsingService.php) · [Halaman detail](../resources/js/pages/customer/products/detail-product.tsx)

Pemilih kapasitas dan warna harus menunjuk `product_variant_id` yang tepat. Harga, stok, gambar, dan tombol beli mengikuti varian yang dipilih. Kombinasi yang kosong, nonaktif, atau habis harus terlihat tidak dapat dibeli. Ini mencegah pilihan seperti `500 ml` warna hitam diam-diam menambahkan SKU warna lain. [Detail produk](../resources/js/pages/customer/products/detail-product.tsx) · [Kontrak keranjang](../app/Models/CartItem.php)

### AD-3. Stok mengikuti siklus pesanan [berlaku]

Keranjang pelanggan menyimpan `product_variant_id`, kuantitas, dan harga saat item ditambahkan atau diperbarui. Server memeriksa bahwa produk terbit, varian aktif, dan jumlah memenuhi `max(0, stock - reserved_stock)`. Harga efektif memakai harga promo varian, harga reguler varian, harga promo produk, lalu harga reguler produk. Keranjang hanya memeriksa ketersediaan. Reservasi terjadi saat checkout. [Keranjang](../app/Services/Customer/CartService.php) · [Checkout](../app/Services/Customer/CheckoutService.php)

| Tahap | Perubahan |
| --- | --- |
| **Reserve** | Checkout memvalidasi ulang alamat milik pembeli, tarif Biteship yang dipilih untuk keranjang itu, harga, dimensi, dan stok. Dalam transaksi, server mengunci baris terkait, membuat pesanan serta snapshot alamat dan item, membuat pembayaran QRIS dan data awal pengiriman, lalu menaikkan `reserved_stock`. `user_id` dan `checkout_idempotency_key` mengidentifikasi pengulangan checkout. [Checkout](../app/Services/Customer/CheckoutService.php) · [Migrasi pesanan](../database/migrations/2026_04_30_000011_create_orders_table.php) |
| **Commit** | Setelah `SUCCESS` DOKU tervalidasi, finalisasi mengurangi `stock` dan `reserved_stock`, menulis log stok, dan menandai `stock_finalized_at`. Pembayaran sukses yang datang setelah reservasi dilepas tetap dicatat sebagai uang masuk. Kasus itu menyimpan alasan kegagalan finalisasi untuk admin dan menahan proses pemenuhan. [Penerapan status](../app/Actions/Payments/ApplyDokuPaymentStatusAction.php) · [Finalisasi stok](../app/Actions/Stock/FinalizeReservedStockAction.php) · [Status admin](../app/Services/Admin/OrderManagementService.php) |
| **Release** | Kedaluwarsa terverifikasi melepas reservasi stok dan voucher tanpa mengurangi stok fisik. Jalur kegagalan pembuatan checkout yang menutup pesanan juga melepas keduanya. Respons sukses DOKU yang cacat atau gagal disimpan dipertahankan untuk rekonsiliasi. Penanda `stock_released_at` dan `stock_finalized_at` mencegah pelepasan berulang. [Pelepasan stok](../app/Actions/Stock/ReleaseStockReservationAction.php) · [Checkout](../app/Services/Customer/CheckoutService.php) |

### AD-4. Bukti pembayaran dan pengiriman punya jalur terpisah [berlaku]

**DOKU.** Checkout meminta URL pembayaran QRIS dari DOKU sesudah transaksi lokal selesai. `GET /payments/doku/finish` hanya mengarahkan pelanggan ke daftar pesanan. Bukti pembayaran masuk lewat `POST /api/payments/doku/notification` atau lookup status DOKU. Webhook memverifikasi tanda tangan pada body asli, mencocokkan invoice, nominal, mata uang jika disertakan, dan identitas kanal QRIS, lalu mencatat notifikasi berdasarkan `Request-Id` dan hash. Request yang sama dengan payload berbeda dicatat sebagai konflik. Notifikasi kedaluwarsa yang kurang lengkap memerlukan verifikasi lewat lookup. [Klien DOKU](../app/Services/Integrations/DokuService.php) · [Webhook DOKU](../app/Services/Customer/DokuWebhookService.php) · [Redirect DOKU](../app/Http/Controllers/Customer/DokuFinishController.php)

Rekonsiliasi memakai action yang sama untuk menerapkan status dari webhook atau lookup. Admin dapat meminta sinkronisasi status. Detail pesanan pelanggan mencoba lookup pembayaran QRIS yang memenuhi syarat, dan scheduler menjalankan `payments:sync-expired-doku` setiap menit untuk pembayaran tertunda yang melewati tenggat atau punya alasan kegagalan. Tenggat lokal hanya memicu pengecekan. Status belum pasti mempertahankan reservasi, dan bukti sukses yang sudah dicatat bertahan saat status lain datang belakangan. [Sinkronisasi DOKU](../app/Actions/Payments/SyncDokuPaymentAction.php) · [Pemicu pelanggan](../app/Services/Customer/OrderService.php) · [Pemicu admin](../app/Services/Admin/PaymentManagementService.php) · [Scheduler](../routes/console.php)

**Biteship.** Checkout mengambil tarif dan menyimpan kurir yang dipilih. Booking dibuat oleh admin saat pesanan memenuhi syarat pemenuhan, termasuk status pembayaran lunas dan finalisasi stok untuk pesanan yang memiliki reservasi. Booking dengan hasil yang belum pasti diblokir dari percobaan ulang otomatis. [Klien Biteship](../app/Services/Integrations/BiteshipService.php) · [Pengelolaan pengiriman](../app/Services/Admin/ShipmentManagementService.php)

`POST /api/shipments/biteship/webhook` memeriksa secret, menyimpan penerimaan berdasarkan hash payload, lalu mencocokkan ID order Biteship, ID tracking, atau nomor resi. Penerimaan tanpa pengiriman yang cocok tetap menunggu. Booking yang sukses mencoba ulang penerimaan terkait dan `shipments:replay-biteship-webhooks` memproses penerimaan yang sudah punya pasangan setiap sepuluh menit. Admin juga bisa mengambil status terbaru dari Biteship jika ID booking tersedia. Transisi mundur, peristiwa duplikat, dan peristiwa lama berdasarkan timestamp provider disaring sebelum status pengiriman diterapkan. [Webhook Biteship](../app/Http/Controllers/Customer/BiteshipWebhookController.php) · [Rekonsiliasi pengiriman](../app/Services/Admin/ShipmentManagementService.php) · [Scheduler](../routes/console.php)

### AD-5. Skema, data awal, dan riwayat transaksi punya batas terpisah [berlaku]

Migrasi adalah acuan skema. `DatabaseSeeder` memanggil `AxeGearSqlSeeder` dan `UserSeeder`. Seeder SQL memuat ulang tabel katalog dan konten AxeGear secara transaksional, serta mengatur `reserved_stock` varian hasil impor ke nol. Impor berhenti jika ada rujukan ke katalog dari tabel seperti item keranjang, item pesanan, ulasan, atau log stok. Jalur ini ditujukan untuk basis data awal tanpa rujukan tersebut. Konversi basis data yang menyimpan riwayat transaksi memerlukan migrasi data tersendiri yang menjaga referensi dan snapshot pesanan. [Migrasi](../database/migrations) · [Seeder utama](../database/seeders/DatabaseSeeder.php) · [Seeder SQL](../database/seeders/AxeGearSqlSeeder.php) · [Snapshot item pesanan](../app/Models/OrderItem.php)

## Pemeriksaan lokal

`composer run dev` menjalankan Laravel, Vite, listener antrean, dan scheduler. SQLite dengan sesi, cache, dan antrean berbasis database adalah konfigurasi lokal bawaan. Provider dikonfigurasi lewat `config/services.php`. Gunakan HTTP fake untuk verifikasi otomatis. `php artisan schedule:list` menampilkan jadwal tanpa menjalankan sinkronisasi. [Skrip Composer](../composer.json) · [Konfigurasi lokal](../.env.example) · [Konfigurasi provider](../config/services.php)

| Area | Pemeriksaan |
| --- | --- |
| Katalog dan keranjang | Jalankan tes form varian, pilihan yang masuk ke keranjang, dan batas stok. Saat pemilih kapasitas diterapkan, periksa harga, stok, dan ID SKU pada dua kapasitas dengan warna sama serta kombinasi yang tidak tersedia. [Form varian](../tests/Feature/Admin/ProductVariantFormTest.php) · [Detail produk](../tests/Feature/Customer/ProductDetailCartStateTest.php) · [Stok keranjang](../tests/Feature/Customer/CartStockAvailabilityTest.php) |
| Pembayaran dan pengiriman | Periksa bukti sukses berulang, kedaluwarsa terverifikasi, lookup gagal yang mempertahankan reservasi, dan webhook Biteship yang datang sebelum booking. [Webhook DOKU](../tests/Feature/Customer/DokuWebhookTest.php) · [Rekonsiliasi DOKU](../tests/Feature/Customer/DokuReconciliationTest.php) · [Ongkir Biteship](../tests/Feature/Customer/BiteshipShippingRateTest.php) · [Pemenuhan admin](../tests/Feature/Admin/OrderFulfillmentWorkflowTest.php) |
| Data awal | Periksa penggantian katalog dan penolakan impor jika katalog masih dirujuk. [Tes seeder](../tests/Feature/AxeGearSqlSeederTest.php) |
