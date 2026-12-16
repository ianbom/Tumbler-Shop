---
title: PRD e-commerce Tumbler
template: prd
version: 1.4.0
status: draft
---

# PRD e-commerce Tumbler

## Masalah dan pengguna

Pembeli perlu menemukan botol minum yang sesuai, membandingkan kapasitas dan warna, serta melihat harga dan stok sebelum membayar. Pengelola toko perlu mengelola katalog, stok per SKU, dan pemenuhan pesanan dari admin yang sudah tersedia.

Tumbler adalah nama kerja. Proyek ini mengadaptasi storefront AxeGear yang sudah berjalan di repo. Alur yang tersedia menjadi acuan. Persyaratan varian kapasitas dan warna di bawah adalah target konversi.

## Sasaran dan ukuran keberhasilan

- Pembeli dapat menuntaskan belanja dari katalog hingga melihat status pesanan dengan akun terverifikasi, alamat, ongkir Biteship, dan pembayaran DOKU.
- Pembeli dapat membedakan SKU berkapasitas dan berwarna berbeda pada halaman yang sama. Harga, foto varian jika tersedia, dan sisa stok sesuai dengan SKU yang dipilih.
- Admin bisa menerbitkan produk tumbler dengan spesifikasi yang tervalidasi, mengelola stok per SKU, lalu memproses dan melacak pesanan lewat alur yang tersedia.
- Verifikasi rilis menggunakan skenario penerimaan di bawah. Target konversi penjualan memerlukan data setelah toko berjalan.

## Cakupan

- Storefront mencakup beranda, katalog, pencarian, filter, kategori, koleksi, detail produk, dan konten bantuan toko. Pertahankan dukungan halaman dan tautan marketplace yang sudah tersedia saat konten relevan.
- Akun pembeli mencakup profil, alamat, wishlist, keranjang, checkout, voucher, riwayat, status pesanan, dan notifikasi sesuai akses yang berlaku.
- Admin mengelola produk, gambar, varian, kategori/koleksi, stok dan log, promosi, konten, pelanggan, pesanan, pembayaran, serta pengiriman. Pertahankan kontrol akses dan audit yang berlaku.
- Konversi mencakup konten dan aset toko, data katalog tumbler, serta pemilihan SKU berdasarkan kapasitas dan warna. Penggantian provider, guest checkout, penambahan sistem ulasan, dan marketplace multi-penjual berada di luar cakupan konversi.

## Persyaratan dan dependensi

`VERIFIED` berarti kemampuan ditemukan di baseline kode `c36e930`, bukan bukti penerimaan rilis. `PROPOSED` menandai target konversi yang tercatat di PRD ini. Kebutuhan asal yang tidak ditemukan dalam sumber berstatus `UNKNOWN`. Admin katalog dan admin operasional adalah persona dengan tanggung jawab berbeda dalam role `admin` yang sama.

Struktur PRD mengikuti BMad. Skenario penerimaan menghubungkan tindakan pembeli, hasil yang bisa diperiksa, dan kasus pembatas sesuai pendekatan Spec Kit. [PRD BMad](.agents/skills/bmod-method/doc-templates/template-prd.md) · [Template Spec Kit](https://github.com/github/spec-kit/blob/main/templates/spec-template.md)

| ID | Status | Persyaratan dan penerimaan | Dependensi dan bukti |
| --- | --- | --- | --- |
| `FR-001` | VERIFIED | Publik dapat membuka beranda, daftar dan detail produk terbit. Pencarian, saringan kategori/koleksi, pengurutan, dan paginasi memperbarui daftar. Produk tidak terbit tidak masuk browsing publik. | Katalog, konten, data varian. [Browsing](app/Services/Customer/ProductBrowsingService.php) · [Rute](routes/web.php) |
| `FR-002` | PROPOSED | Satu model tumbler punya satu listing. Kombinasi kapasitas dan warna memilih satu SKU yang menentukan harga, foto jika tersedia, dan ketersediaan. Bedakan pasangan yang tidak dijual dari SKU yang habis. | `ProductVariant`, desain, admin, keranjang. [Desain](design.md) · [Model](app/Models/ProductVariant.php) |
| `FR-003` | VERIFIED | Akun terverifikasi dapat mengelola alamat, wishlist, keranjang, riwayat dan notifikasi miliknya. Keranjang menerima ID varian dan menyimpan pilihan per SKU. | [Otorisasi](docs/security/AUTHORIZATION.md) · [Keranjang](app/Services/Customer/CartService.php) |
| `FR-004` | VERIFIED | Pembeli memilih alamat milik sendiri, tarif Biteship, dan voucher aktif bila memenuhi syarat. Checkout memvalidasi snapshot ongkir, menghitung ulang total IDR, dan membuat paling banyak satu pesanan per kunci idempotensi pembeli. | [Aturan bisnis](docs/product/BUSINESS-RULES.md) · [Checkout](app/Services/Customer/CheckoutService.php) |
| `FR-005` | VERIFIED | Pembeli membayar melalui DOKU QRIS. Konfirmasi provider memfinalisasi stok paling banyak sekali. Kedaluwarsa terkonfirmasi melepas reservasi. Jika bukti belum final, status perlu rekonsiliasi. | [Status pembayaran](app/Actions/Payments/ApplyDokuPaymentStatusAction.php) · [Rekonsiliasi](tests/Feature/Customer/DokuReconciliationTest.php) |
| `FR-006` | VERIFIED | Admin menyiapkan dan memesan pengiriman Biteship bagi pesanan yang memenuhi syarat. Pembeli dapat membaca status dan nomor pelacakan yang tersedia. | [Pemenuhan](app/Services/Admin/ShipmentManagementService.php) · [Tes](tests/Feature/Admin/OrderFulfillmentWorkflowTest.php) |
| `FR-007` | VERIFIED | Admin mengelola produk, varian, kategori, koleksi, konten, promosi, penyesuaian stok, pengguna admin, dan pekerjaan operasional. Tersedia ringkasan, log dan ekspor laporan sesuai rute. | [Rute admin](routes/web.php) · [Laporan](app/Services/Admin/ReportService.php) · [Spesifikasi halaman](docs/ui-ux/PAGE-SPECIFICATION.md) |
| `FR-008` | PROPOSED | Saat konversi, ganti materi merek dan katalog dengan data resmi tumbler. Pertahankan riwayat pesanan dan snapshot SKU untuk database yang sudah berisi transaksi. | Persetujuan aset, katalog dan strategi data. [Aturan database](docs/database/DATABASE-RULES.md) |
| `FR-009` | VERIFIED | Admin memilih produk Flash Sale untuk beranda. Hitung mundur kembali ke 24 jam setiap pukul 00.00 WIB. Harga mengikuti katalog dan hanya admin yang mengubah pilihan. Bagian ini disembunyikan saat kosong. | [Aturan bisnis](docs/product/BUSINESS-RULES.md) · [Tes Flash Sale](tests/Feature/Admin/FlashSaleTest.php) |
| `NFR-001` | VERIFIED | Batas transaksi memeriksa akses pengguna dan validitas provider di server. Status eksternal yang dikirim ulang tidak boleh menggandakan pesanan, pemakaian voucher, atau finalisasi stok. | [Aturan keamanan](docs/security/SECURITY-RULES.md) · [Alur sistem](docs/architecture/SYSTEM-FLOW.md) |
| `NFR-002` | PROPOSED | Halaman storefront target bekerja pada layar ponsel, tablet, dan desktop. Pilihan, keadaan stok, fokus, dan respons tindakan dapat dikenali dengan keyboard dan pembaca layar. | [Desain](design.md) · [Sistem desain](docs/ui-ux/DESIGN-SYSTEM.md) |

### Batas saat ini

Pembatalan pesanan oleh pembeli tersedia sebagai rute yang memberi pesan bahwa pembatalan DOKU sementara dinonaktifkan. Migrasi penyederhanaan katalog menghapus tabel ulasan. Hasil visual dan operasional produksi memerlukan verifikasi terpisah. [Layanan pesanan](app/Services/Customer/OrderService.php) · [Rute](routes/web.php)

PRD AxeGear pada `git show 5c58f98:prd.md` menyebut Midtrans Snap dan ulasan produk. Checkout baseline memakai DOKU QRIS, dan persyaratan konversi saat ini menempatkan alur ulasan di luar cakupan. Riwayat Git yang tersedia belum membuktikan persetujuan bisnis historis untuk kedua butir tersebut. [Pembayaran](app/Services/Integrations/DokuService.php)

## Aturan produk

- **Produk** adalah model botol minum dengan satu halaman detail. Kapasitas seperti `500 ml` dan `750 ml` adalah contoh opsi di halaman tersebut. Material, jenis tutup, dimensi, isi paket, serta petunjuk perawatan ditampilkan jika datanya tersedia.
- **Varian** adalah kombinasi kapasitas dan warna yang benar-benar dijual. Setiap varian punya SKU unik, stok, dan foto opsional. Harga normal, berat, serta dimensi pengiriman wajib untuk SKU aktif. Kartu memakai harga efektif SKU aktif termurah yang cocok dengan filter. Gunakan SKU terpilih pada penambahan ke keranjang dan pencatatan pesanan.
- **Ketersediaan** bergantung pada status aktif SKU dan stok setelah reservasi. Pilihan yang tidak valid atau habis dinyatakan di detail produk. Alur keranjang dan checkout memeriksa ulang stok dan harga melalui backend.
- **Pembayaran dan pengiriman** mengikuti alur yang tersedia. DOKU memproses pembayaran QRIS. Biteship menghitung ongkir serta melacak pengiriman. Permintaan checkout atau webhook yang dikirim ulang harus menjaga konsistensi status, stok, dan pesanan.
- **Penjualan final.** Tumbler tidak menyediakan refund. Pesanan tidak dapat dibatalkan setelah pembayaran berhasil, meski pesanan belum diproses atau dikirim. [Aturan bisnis](docs/product/BUSINESS-RULES.md#pembayaran-pengiriman-dan-pesanan)
- **Data toko**. Gunakan informasi produk, foto, merek, kontak, dan kebijakan yang disetujui pemilik. Pertahankan SKU dan snapshot pada riwayat pesanan yang sudah ada. Jalankan penggantian katalog hanya di lingkungan yang sudah ditetapkan untuk pekerjaan tersebut.

## Perjalanan pengguna

| Pengguna | Alur |
| --- | --- |
| Pengunjung | Temukan tumbler melalui katalog, kategori, koleksi, pencarian, atau filter. Buka detail, lihat spesifikasi dan opsi, lalu masuk untuk melanjutkan transaksi. |
| Pembeli | Pilih warna lalu kapasitas, verifikasi harga dan stok, tambahkan SKU ke keranjang, pilih alamat dan ongkir, gunakan voucher bila tersedia, lalu bayar. Lanjutkan dari detail pesanan bila tautan pembayaran masih dapat digunakan. |
| Admin katalog | Buat produk dan tambahkan foto, kategori, koleksi, spesifikasi, serta SKU untuk kombinasi yang dijual. Publikasikan produk dan kelola stok per varian. |
| Admin operasional | Pantau pembayaran, tinjau pesanan yang siap dipenuhi, buat pengiriman, dan periksa tracking atau log bila status tertunda. |

## Kriteria penerimaan

| Area | Skenario yang harus terbukti |
| --- | --- |
| Detail produk | Satu produk memiliki beberapa kombinasi kapasitas dan warna. Berpindah dari `500 ml / Hitam` ke `750 ml / Hijau` memperbarui pilihan SKU, harga, stok, dan foto bila tersedia. Kombinasi yang tidak dijual dibedakan dari SKU aktif yang habis. |
| Varian dan keranjang | Dua SKU berbeda dari produk yang sama dapat menjadi item terpisah. SKU nonaktif atau habis tidak dapat ditambahkan. Jika stok berubah setelah item masuk keranjang, checkout memvalidasi jumlah terbaru dan memberi umpan balik yang dapat ditindaklanjuti. |
| Checkout dan stok | Pembeli dengan akun terverifikasi dapat memilih alamat, opsi Biteship, dan voucher yang berlaku. Pesanan menahan stok sementara. Pembayaran berhasil memfinalisasi stok sekali dan status terminal kedaluwarsa melepaskan reservasi sesuai alur yang ada. |
| Pesanan dan pengiriman | Pembeli dapat melihat pembayaran, pesanan, dan tracking yang tersedia. Admin dapat membuat pengiriman untuk pesanan yang memenuhi syarat, lalu memeriksa pembaruan status. |
| Konten dan antarmuka | Storefront menampilkan identitas dan konten Tumbler yang disetujui. Katalog dan pemilih varian dapat digunakan dengan keyboard dan layar kecil. Gambar, harga Rupiah, stok, keadaan kosong, dan kesalahan terbaca dengan jelas. |

## Peta pekerjaan

| Bagian | Hasil |
| --- | --- |
| Katalog dan konten | Produk tumbler, kategori dan koleksi, foto, materi toko, serta default admin sesuai domain baru. |
| Pemilihan varian | Detail, admin, dan keranjang konsisten untuk kapasitas × warna per SKU. |
| Verifikasi alur belanja | Skenario katalog, stok, checkout, pembayaran, dan pengiriman terhubung dengan acuan implementasi dan tes repo. |

## Keputusan tertunda dan risiko

- Pemilik perlu menetapkan nama dan aset final, inventori awal, foto, manfaat yang bisa diklaim, kontak, serta kebijakan. Nilai kapasitas dan warna di dokumen ini hanya contoh skenario.
- Sebelum penggantian katalog, tentukan sumber data tumbler dan lingkungan target. Seeder default memuat data demo Tumbler. Lihat batas data di [arsitektur](docs/architecture.md).
- Lihat [desain](design.md) untuk pola UI dan [arsitektur](docs/architecture.md) untuk rute, integrasi, dan verifikasi teknis.
