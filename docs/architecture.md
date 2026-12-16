---
title: Arsitektur Tumbler
template: arch-spine
version: 1.0.0
category: delivery
status: draft
---

# Arsitektur Tumbler

Tumbler adalah nama kerja toko yang dikembangkan dari AxeGear. Dokumen ini mencatat batas sistem yang sudah berjalan dan kontrak varian yang dituju. Cakupan konversi dan kriteria penerimaan ada di [PRD](../prd.md). Struktur keputusan mengikuti [BMad v7.1.0 Architecture Spine](../.agents/skills/bmod-method/doc-templates/template-arch-spine.md).

## Konteks dan sasaran arsitektur

Peta di bawah menggambarkan baseline sumber `c36e930`. Arsitektur mendukung dua permukaan interaksi, storefront dan admin, dengan stok serta pesanan di satu aplikasi Laravel. Pemisahan proses pembayaran, pengiriman, dan persediaan diperlukan karena masing-masing mempunyai pemilik status dan waktu konfirmasi sendiri. Sasaran konversi adalah mengubah domain katalog sambil mempertahankan batas transaksi yang sudah ada. Untuk daftar kebutuhan lihat [PRD](../prd.md), untuk perilaku lihat [aturan bisnis](product/BUSINESS-RULES.md), dan untuk aliran lihat [alur sistem](architecture/SYSTEM-FLOW.md).

```mermaid
flowchart LR
    Viewer[Pengunjung dan pembeli] --> Browser[Browser Inertia dan React]
    Admin[Pengelola toko] --> Browser
    Browser <-->|HTTP web| Laravel[Laravel storefront dan admin]
    Laravel <--> Database[(Database Eloquent)]
    Laravel --> Files[(Disk aset)]
    Laravel <-->|Checkout, status, webhook| Doku[DOKU QRIS]
    Laravel <-->|Tarif, booking, tracking, webhook| Biteship[Biteship]
    Browser <-->|OAuth redirect| Google[Google OAuth]
    Laravel <-->|Pertukaran dan profil OAuth| Google
    Scheduler[Laravel scheduler] --> Laravel
    Laravel --> Queue[(Antrean Laravel)]
    Worker[Worker Laravel] --> Queue
    Worker --> Mail[Transport mail]
    Laravel -->|Email pengiriman| Mail
```

## Stack dan batas sistem

Laravel 13 melayani toko dan admin dalam satu aplikasi. Rute web menghubungkan controller ke halaman Inertia 3 dan endpoint JSON untuk tindakan seperti pemilihan ongkir. Controller memakai Form Request untuk validasi input dan mendelegasikan aturan bisnis ke service atau action. Eloquent dan migrasi mengatur relasi serta penyimpanan. Rute API menerima notifikasi eksternal DOKU dan Biteship. [Manifest PHP](../composer.json) · [Rute web](../routes/web.php) · [Rute API](../routes/api.php) · [Bootstrap Laravel](../bootstrap/app.php)

React 19 dan TypeScript merender halaman Inertia dari `resources/js/pages`. `app.tsx` memilih layout admin, autentikasi, atau pengaturan berdasarkan nama halaman. Layout toko memakai `ShopLayout` untuk navigasi, konten, dan footer. Ini struktur awal dari AxeGear untuk adaptasi visual Tumbler. [Panel admin](ui-ux/admin/DESIGN.md) memakai Laravel dan database untuk dashboard, produk, daftar kategori, pembacaan pesanan, penerima email pembelian, pengelolaan pelanggan, akun admin serta [pengaturan situs](../app/Services/Admin/SettingManagementService.php) di `site_settings`. Modul lain masih menggunakan data contoh. Di luar panel, props bersama seperti pengguna, jumlah isi keranjang, dan kategori berasal dari `HandleInertiaRequests`. [Manifest frontend](../package.json) · [Entry point](../resources/js/app.tsx) · [CSS](../resources/css/app.css) · [Layout toko](../resources/js/layouts/shop-layout.tsx) · [Layout admin](../resources/js/layouts/admin-layout.tsx) · [Middleware Inertia](../app/Http/Middleware/HandleInertiaRequests.php)

| Modul | Tanggung jawab dan batas dependensi | Titik masuk |
| --- | --- | --- |
| Katalog dan konten | Publik membaca produk terbit, kategori, Flash Sale, dan halaman informasi toko. Admin mengelola data, banner, aset, serta pengaturan toko. | [Browsing](../app/Services/Customer/ProductBrowsingService.php) · [Admin produk](../app/Services/Admin/ProductManagementService.php) · [Konten](../routes/web.php) |
| Identitas dan akun | Fortify serta Google login membentuk sesi. Middleware dan pemeriksaan kepemilikan menentukan akses transaksi dan operasi admin. | [Autentikasi](security/AUTHENTICATION.md) · [Otorisasi](security/AUTHORIZATION.md) |
| Pembelian dan persediaan | Keranjang menunjuk SKU. Checkout mengikat alamat, penawaran ongkir, voucher, total, dan snapshot. Aksi stok mengurus finalisasi dan pelepasan saat status memenuhi syarat. | [Keranjang](../app/Services/Customer/CartService.php) · [Checkout](../app/Services/Customer/CheckoutService.php) · [Aksi stok](../app/Actions/Stock) |
| Pembayaran dan pengiriman | Klien provider mengurus HTTP dan normalisasi respons. Service, action, serta webhook memproses perubahan domain dengan batas transaksi lokal. | [Klien provider](../app/Services/Integrations) · [Alur](architecture/SYSTEM-FLOW.md) |
| Operasi toko | Admin memproses order, memeriksa log, mengatur notifikasi dan alamat, serta membaca laporan dengan ekspor CSV. | [Admin order](../app/Services/Admin/OrderManagementService.php) · [Laporan](../app/Services/Admin/ReportService.php) |
| Persistensi | Eloquent, constraint migrasi, dan snapshot menangani hubungan transaksi. Driver dapat dikonfigurasi. SQL laporan hanya mempunyai cabang SQLite dan sintaks bergaya MySQL. | [ERD](database/ERD.md) · [Aturan database](database/DATABASE-RULES.md) · [Laporan](../app/Services/Admin/ReportService.php) |

## Runtime dan operasi

- **HTTP dan rendering.** Blade memasang container Inertia dan aset Vite. Controller mengembalikan halaman Inertia, redirect, atau JSON/stream sesuai endpoint. Route API mencakup `/api/user` dengan Sanctum dan dua webhook provider. Konfigurasi menyalakan opsi SSR, tetapi peninjauan sumber belum memverifikasi worker SSR yang aktif. [Blade](../resources/views/app.blade.php) · [Inertia](../config/inertia.php) · [Rute API](../routes/api.php) · [Aturan frontend](engineering/FRONTEND-RULES.md)
- **Proses latar.** `payments:sync-expired-doku` dijadwalkan tiap menit dan `shipments:replay-biteship-webhooks` tiap sepuluh menit. Keduanya `withoutOverlapping()`. Email pembayaran untuk penerima aktif masuk antrean setelah commit. Email saat shipment dibuat dikirim sinkron dalam request admin setelah transaksi booking. Aktivitas scheduler dan worker produksi perlu diverifikasi. [Jadwal](../routes/console.php) · [Job email](../app/Jobs/SendPaidOrderNotificationJob.php) · [Layanan shipment](../app/Services/Admin/ShipmentManagementService.php)
- **Cache dan error.** Driver cache lokal default database. Rekonsiliasi pembayaran menggunakan `Cache::lock` per pembayaran, di samping row lock dan penanda domain. Validasi aplikasi memakai `ValidationException`; respons dan redirect dipetakan di controller. Log checkout, sinkronisasi, tracking, dan aktivitas admin merupakan bukti operasional yang tersedia di desain. Pengumpulan log, alarm, dan retensi produksi berstatus `UNKNOWN`. [Cache](../config/cache.php) · [Rekonsiliasi](../app/Actions/Payments/SyncDokuPaymentAction.php) · [Logging](../config/logging.php) · [Aturan keamanan](security/SECURITY-RULES.md)
- **Deployment dan skala.** `public/` adalah titik masuk web. Build, storage file, cache/session/queue, worker, scheduler, dan integrasi provider menjadi dependensi operasi. Deployment aktif, topologi replika, dan penyimpanan bersama tidak terverifikasi dari kode. Banyak worker atau replika harus berbagi atau mengoordinasikan state yang bergantung pada database dan lock. Pemeriksaan kapasitas serta topologi aktual merupakan pekerjaan terpisah. [Entry point](../public/index.php) · [Composer](../composer.json) · [Filesystem](../config/filesystems.php) · [README](../README.md)

## Keputusan dan aturan lintas fitur

Catatan berstatus `berlaku` merangkum kontrak kode pada baseline. Label `target` berasal dari persyaratan konversi. Format mengadaptasi konteks dan batas arc42 serta status, keputusan, dan dampak dari MADR. Riwayat lokal belum memuat alasan historis untuk setiap keputusan. [arc42](https://github.com/arc42/arc42-template) · [MADR](https://github.com/adr/madr)

### AD-1. Rute Laravel sebagai acuan frontend [berlaku]

Berlaku untuk navigasi dan formulir toko serta admin. Gunakan fungsi Wayfinder dari `@/routes` atau `@/actions` saat frontend memanggil Laravel. Ubah definisi rute atau controller di Laravel, lalu regenerasi `resources/js/actions`, `resources/js/routes`, dan `resources/js/wayfinder` lewat plugin Vite. Kontrak ini menjaga parameter rute tetap selaras saat backend berubah. [Rute web](../routes/web.php) · [Konfigurasi Vite](../vite.config.ts)

### AD-2. Satu listing, satu SKU per kombinasi kapasitas dan warna [target]

`Product` adalah listing yang memuat nama, slug, kategori, foto produk, dan deskripsi. `ProductVariant` adalah unit yang dibeli, dengan SKU unik, warna, kapasitas `size`, harga, gambar, stok, berat, dan dimensi paket. Kartu menggunakan harga efektif termurah dari SKU aktif yang memenuhi filter. Admin dapat mengelola varian dari form produk dan dari halaman varian tersendiri. Keduanya menulis ke model varian yang sama. [Product](../app/Models/Product.php) · [ProductVariant](../app/Models/ProductVariant.php) · [Pengelolaan produk](../app/Services/Admin/ProductManagementService.php) · [Pengelolaan varian](../app/Services/Admin/ProductVariantService.php) · [Migrasi varian](../database/migrations/2026_04_30_000006_create_product_variants_table.php)

Halaman detail menampilkan warna terlebih dahulu dan menyesuaikan daftar kapasitas dengan warna yang dipilih. Gunakan `size` untuk label kapasitas seperti `500 ml`, dan petakan setiap kombinasi yang dijual ke tepat satu varian. Keunikan kombinasi merupakan kontrak target. Skema saat ini menjamin keunikan SKU. [Payload detail](../app/Services/Customer/ProductBrowsingService.php) · [Halaman detail](../resources/js/pages/customer/products/detail-product.tsx)

Pemilih kapasitas dan warna harus menunjuk `product_variant_id` yang tepat. Harga, stok, gambar, dan tombol beli mengikuti varian yang dipilih. Kombinasi yang kosong, nonaktif, atau habis harus terlihat tidak dapat dibeli. Ini mencegah pilihan seperti `500 ml` warna hitam diam-diam menambahkan SKU warna lain. [Detail produk](../resources/js/pages/customer/products/detail-product.tsx) · [Kontrak keranjang](../app/Models/CartItem.php)

### AD-3. Stok mengikuti siklus pesanan [berlaku]

Keranjang pelanggan menyimpan `product_variant_id`, kuantitas, dan harga saat item ditambahkan atau diperbarui. Server memeriksa bahwa produk terbit, varian aktif, dan jumlah memenuhi `max(0, stock - reserved_stock)`. Harga efektif memakai harga promo SKU bila lebih rendah, atau harga normal SKU. SKU tanpa harga normal tidak dapat dibeli. Keranjang hanya memeriksa ketersediaan. Reservasi terjadi saat checkout. [Keranjang](../app/Services/Customer/CartService.php) · [Checkout](../app/Services/Customer/CheckoutService.php)

| Tahap | Perubahan |
| --- | --- |
| **Reserve** | Checkout memvalidasi ulang alamat milik pembeli, tarif Biteship yang dipilih untuk keranjang itu, harga, dimensi, dan stok. Dalam transaksi, server mengunci baris terkait, membuat pesanan serta snapshot alamat dan item, membuat pembayaran QRIS dan data awal pengiriman, lalu menaikkan `reserved_stock`. `user_id` dan `checkout_idempotency_key` mengidentifikasi pengulangan checkout. [Checkout](../app/Services/Customer/CheckoutService.php) · [Migrasi pesanan](../database/migrations/2026_04_30_000011_create_orders_table.php) |
| **Commit** | Setelah `SUCCESS` DOKU tervalidasi, finalisasi mengurangi `stock` dan `reserved_stock`, menulis log stok, dan menandai `stock_finalized_at`. Pembayaran sukses yang datang setelah reservasi dilepas tetap dicatat sebagai uang masuk. Kasus itu menyimpan alasan kegagalan finalisasi untuk admin dan menahan proses pemenuhan. [Penerapan status](../app/Actions/Payments/ApplyDokuPaymentStatusAction.php) · [Finalisasi stok](../app/Actions/Stock/FinalizeReservedStockAction.php) · [Status admin](../app/Services/Admin/OrderManagementService.php) |
| **Release** | Kedaluwarsa terverifikasi melepas reservasi stok dan voucher tanpa mengurangi stok fisik. Jalur kegagalan pembuatan checkout yang menutup pesanan juga melepas keduanya. Respons sukses DOKU yang cacat atau gagal disimpan dipertahankan untuk rekonsiliasi. `stock_released_at` dan `stock_finalized_at` menjaga pelepasan stok, sedangkan `voucher_released_at` menjaga pelepasan voucher. [Pelepasan stok](../app/Actions/Stock/ReleaseStockReservationAction.php) · [Pelepasan voucher](../app/Actions/Vouchers/ReleaseVoucherReservationAction.php) · [Checkout](../app/Services/Customer/CheckoutService.php) |

### AD-4. Bukti pembayaran dan pengiriman punya jalur terpisah [berlaku]

**DOKU.** Checkout meminta URL pembayaran QRIS dari DOKU sesudah transaksi lokal selesai. `GET /payments/doku/finish` hanya mengarahkan pelanggan ke daftar pesanan. Bukti pembayaran masuk lewat `POST /api/payments/doku/notification` atau lookup status DOKU. Webhook memverifikasi tanda tangan pada body asli, mencocokkan invoice, nominal, mata uang jika disertakan, dan identitas kanal QRIS, lalu mencatat notifikasi berdasarkan `Request-Id` dan hash. Request yang sama dengan payload berbeda dicatat sebagai konflik. Notifikasi kedaluwarsa yang kurang lengkap memerlukan verifikasi lewat lookup. [Klien DOKU](../app/Services/Integrations/DokuService.php) · [Webhook DOKU](../app/Services/Customer/DokuWebhookService.php) · [Redirect DOKU](../app/Http/Controllers/Customer/DokuFinishController.php)

Rekonsiliasi memakai action yang sama untuk menerapkan status dari webhook atau lookup. Admin dapat meminta sinkronisasi status. Detail pesanan pelanggan mencoba lookup pembayaran QRIS yang memenuhi syarat, dan scheduler menjalankan `payments:sync-expired-doku` setiap menit untuk pembayaran tertunda yang melewati tenggat atau punya alasan kegagalan. Tenggat lokal hanya memicu pengecekan. Status belum pasti mempertahankan reservasi, dan bukti sukses yang sudah dicatat bertahan saat status lain datang belakangan. [Sinkronisasi DOKU](../app/Actions/Payments/SyncDokuPaymentAction.php) · [Pemicu pelanggan](../app/Services/Customer/OrderService.php) · [Pemicu admin](../app/Services/Admin/PaymentManagementService.php) · [Scheduler](../routes/console.php)

**Biteship.** Checkout mengambil tarif dan menyimpan kurir yang dipilih. Booking dibuat oleh admin saat pesanan memenuhi syarat pemenuhan, termasuk status pembayaran lunas dan finalisasi stok untuk pesanan yang memiliki reservasi. Booking dengan hasil yang belum pasti diblokir dari percobaan ulang otomatis. [Klien Biteship](../app/Services/Integrations/BiteshipService.php) · [Pengelolaan pengiriman](../app/Services/Admin/ShipmentManagementService.php)

`POST /api/shipments/biteship/webhook` memeriksa secret, menyimpan penerimaan berdasarkan hash payload, lalu mencocokkan ID order Biteship, ID tracking, atau nomor resi. Penerimaan tanpa pengiriman yang cocok tetap menunggu. Booking yang sukses mencoba ulang penerimaan terkait dan `shipments:replay-biteship-webhooks` memproses penerimaan yang sudah punya pasangan setiap sepuluh menit. Admin juga bisa mengambil status terbaru dari Biteship jika ID booking tersedia. Transisi mundur, peristiwa duplikat, dan peristiwa lama berdasarkan timestamp provider disaring sebelum status pengiriman diterapkan. [Webhook Biteship](../app/Http/Controllers/Customer/BiteshipWebhookController.php) · [Rekonsiliasi pengiriman](../app/Services/Admin/ShipmentManagementService.php) · [Scheduler](../routes/console.php)

### AD-5. Skema, data awal, dan riwayat transaksi punya batas terpisah [berlaku]

Migrasi adalah acuan skema. `DatabaseSeeder` mengisi katalog dan konten demo Tumbler dalam transaksi. Seed ulang menjaga stok dan reservasi. Di lokal dan testing, pengaturan toko kembali ke data demo Keputih. Konversi basis data yang menyimpan riwayat transaksi memerlukan migrasi data tersendiri untuk menjaga referensi dan snapshot pesanan. [Aturan database](database/DATABASE-RULES.md#data-awal-tumbler) · [Snapshot item pesanan](../app/Models/OrderItem.php)

## Pemeriksaan lokal

`composer run dev` menjalankan Laravel, Vite, listener antrean, dan scheduler. SQLite dengan sesi, cache, dan antrean berbasis database adalah konfigurasi lokal bawaan. Provider dikonfigurasi lewat `config/services.php`. Gunakan HTTP fake untuk verifikasi otomatis. `php artisan schedule:list` menampilkan jadwal tanpa menjalankan sinkronisasi. [Skrip Composer](../composer.json) · [Konfigurasi lokal](../.env.example) · [Konfigurasi provider](../config/services.php)

| Area | Pemeriksaan |
| --- | --- |
| Katalog dan keranjang | Jalankan tes form varian, pilihan yang masuk ke keranjang, dan batas stok. Saat pemilih kapasitas diterapkan, periksa harga, stok, dan ID SKU pada dua kapasitas dengan warna sama serta kombinasi yang tidak tersedia. [Form varian](../tests/Feature/Admin/ProductVariantFormTest.php) · [Detail produk](../tests/Feature/Customer/ProductDetailCartStateTest.php) · [Stok keranjang](../tests/Feature/Customer/CartStockAvailabilityTest.php) |
| Pembayaran dan pengiriman | Periksa bukti sukses berulang, kedaluwarsa terverifikasi, lookup gagal yang mempertahankan reservasi, dan webhook Biteship yang datang sebelum booking. [Webhook DOKU](../tests/Feature/Customer/DokuWebhookTest.php) · [Rekonsiliasi DOKU](../tests/Feature/Customer/DokuReconciliationTest.php) · [Ongkir Biteship](../tests/Feature/Customer/BiteshipShippingRateTest.php) · [Pemenuhan admin](../tests/Feature/Admin/OrderFulfillmentWorkflowTest.php) |
| Data awal | Periksa katalog dan konten demo Tumbler, lalu jalankan seed ulang untuk membuktikan stok dan edit katalog terjaga. [Tes seeder](../tests/Feature/SeederTaxonomyTest.php) |

## Pertanyaan terbuka

| ID | Keputusan atau bukti yang dibutuhkan | Acuan |
| --- | --- | --- |
| `OQ-01` | Nama, logo, foto, spesifikasi dan klaim yang disetujui, kontak, serta kebijakan toko Tumbler. | [PRD](../prd.md#keputusan-tertunda-dan-risiko) · [Desain](../design.md#keputusan-yang-masih-terbuka) |
| `OQ-02` | Dataset awal, inventaris skema aktual tiap lingkungan, serta strategi menjaga riwayat ketika mengganti katalog atau memakai database lama. | [Aturan database](database/DATABASE-RULES.md#data-awal-tumbler) |
| `OQ-03` | Status lisensi aplikasi dan cakupan aset. | [README](../README.md#lisensi) |
| `OQ-04` | Kanal pelaporan privat, dukungan versi, target penanganan, dan kebijakan pengungkapan. | [Kebijakan keamanan](../SECURITY.md#keputusan-yang-perlu-ditetapkan-pemilik) |
| `OQ-05` | Kewajiban MFA, aturan penautan Google, pencabutan sesi, perlindungan admin terakhir, klasifikasi label, dan retensi data/log. | [Aturan keamanan](security/SECURITY-RULES.md#verifikasi-sebelum-produksi) |
| `OQ-06` | Runtime, driver, ingress, layanan eksternal, worker/scheduler dan alur deployment produksi yang benar-benar aktif. | [Runtime](#runtime-dan-operasi) · [Deployment](../README.md#deployment) |
| `OQ-07` | Strategi cabang, gate CI, kebutuhan reviewer, serta proses merge dan rilis. | [Kontribusi](../CONTRIBUTING.md#alur-yang-diusulkan) |
