# Tumbler

Tumbler adalah toko botol minum. Repo menyediakan katalog publik, akun pelanggan, keranjang, checkout DOKU QRIS, tarif dan pengiriman Biteship, serta admin untuk katalog, stok, pesanan, konten, pengguna, dan laporan. Pemilihan satu SKU untuk kombinasi kapasitas dan warna merupakan target konversi. [PRD](prd.md) · [Arsitektur](docs/architecture.md)

## Prasyarat

| Bagian | Versi dan sumber |
| --- | --- |
| Backend | PHP **8.4+** untuk paket terkunci saat ini, Composer 2, Laravel **13.6.0**, Inertia Laravel **3.0.6**, Fortify **1.36.2**, Sanctum **4.3.1**, Socialite **5.27.0**. Manifest proyek mendeklarasikan `^8.3`, tetapi beberapa paket Symfony 8 pada lockfile memerlukan PHP 8.4. [Composer](composer.json) · [Lockfile](composer.lock) |
| Frontend | Node.js **22.12+** sesuai jalur Node 22 pada CI dan syarat Vite 8, npm, React **19.2.6**, Inertia React **3.1.1**, TypeScript **5.9.3**, Tailwind CSS **4.2.4**, Vite **8.0.11**. [Manifest](package.json) · [Lockfile](package-lock.json) · [CI](.github/workflows/tests.yml) |
| Data | SQLite default lokal dan driver database untuk sesi, cache, serta antrean. Pastikan driver PDO terpasang dan file SQLite siap. Konfigurasi driver lain perlu diuji terhadap query dan migrasi aplikasi. [Contoh env](.env.example) · [Database](config/database.php) · [Aturan database](docs/database/DATABASE-RULES.md) |

## Menjalankan di lokal

1. Gunakan checkout kerja lokal dengan database kosong. Bila memilih SQLite default di Windows, siapkan file sebelum memanggil setup.

   ```powershell
   if (-not (Test-Path -LiteralPath database/database.sqlite)) {
       New-Item -ItemType File -Path database/database.sqlite | Out-Null
   }
   ```

2. Jalankan `composer run setup` untuk memasang dependensi, menyalin `.env.example` jika `.env` belum ada, menjalankan pembuatan key dan migrasi, lalu membangun aset. Pakai skrip ini untuk lingkungan lokal baru. Skrip tetap menjalankan `key:generate` dan `migrate --force` saat `.env` sudah ada, jadi untuk checkout yang sudah dikonfigurasi jalankan langkah individual yang diperlukan. Skrip setup tidak menjalankan seeder. [Skrip Composer](composer.json)
3. Atur `APP_URL`, database, sesi, cache, antrean, dan filesystem melalui `.env`. Gunakan `php artisan storage:link` bila unggahan di disk `public` perlu disajikan dari web. [Contoh env](.env.example) · [Filesystem](config/filesystems.php)
4. Jalankan `composer run dev`. Skrip menjalankan Laravel, Vite, queue listener, dan scheduler. Buka URL yang dicetak server PHP. `GET /up` adalah health route aplikasi. [Composer](composer.json) · [Bootstrap](bootstrap/app.php)

Seeder mengisi katalog dan konten demo Tumbler. Untuk mengisi basis data yang sudah dimigrasi, jalankan `php artisan db:seed`. Gunakan `php artisan db:seed --class=ProductSeeder` untuk memperbarui katalog saja. Seed awal memuat 6 kategori, 18 produk, 70 SKU, dan 21 foto. Migrasi awal memakai skema bersih 35 tabel. Penghapusan tabel lama dan jadwal voucher memerlukan pembuatan ulang database lokal. Untuk memulai ulang pada database lokal sekali pakai, jalankan `php artisan migrate:fresh --seed`. Untuk koneksi MySQL lokal yang sudah diperiksa, pilih koneksi secara eksplisit dengan `php artisan migrate:fresh --seed --database=mysql`. Reset menghapus seluruh tabel dan data pada database koneksi terpilih. [Seeder](database/seeders/DatabaseSeeder.php) · [Aturan database](docs/database/DATABASE-RULES.md) · [Kredit foto](public/img/tumbler/products/credits.txt)

Pada `APP_ENV=local` atau `testing`, seeder membuat [akun demo](database/seeders/UserSeeder.php), memilih enam produk Flash Sale, dan menimpa 19 pengaturan toko dengan data dummy Kenkay Drinkware di Keputih, Sukolilo. Periksa kontak dan asal pengiriman sebelum integrasi nyata. Kredensial provider tetap di `.env`.

Untuk mengisi dashboard, daftar pelanggan, dan pesanan setelah katalog tersedia, jalankan `php artisan db:seed --class=StoreActivitySeeder` di lingkungan lokal. [Seeder aktivitas toko](database/seeders/StoreActivitySeeder.php) menambahkan 60 hari riwayat fiktif tanpa reset, perubahan saldo stok, email, atau permintaan ke DOKU dan Biteship. Angka demo ikut dihitung dalam laporan. Perintah berikutnya melewati data jika pesanan demo sudah ada. [Batas data demo](docs/database/DATABASE-RULES.md#data-awal-tumbler)

Database lama dengan migrasi tertunda perlu menyelesaikan rantai migrasi pada commit `2df3347` sebelum memakai versi gabungan. [Panduan migrasi](docs/database/DATABASE-RULES.md#sumber-dan-cakupan-skema)

### Konfigurasi integrasi

| Fitur | Variabel yang relevan |
| --- | --- |
| Pembayaran | `DOKU_CLIENT_ID`, `DOKU_SECRET_KEY`, `DOKU_IS_PRODUCTION`. Gunakan kredensial sandbox dalam verifikasi lokal yang memang memerlukan provider. |
| Ongkir dan booking | `BITESHIP_API_KEY` dan konfigurasi `BITESHIP_ORIGIN_*` atau pengaturan toko sesuai alur. Webhook memakai `BITESHIP_WEBHOOK_SECRET`. |
| Login Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` dengan callback `/auth/google/callback`. |
| Email | `MAIL_MAILER` serta opsi transport yang dipilih. Gunakan mailer lokal yang sesuai untuk memeriksa email tanpa pengiriman eksternal. |

Simpan nilai rahasia di lingkungan yang tepat. Cocokkan nama tambahan pada konfigurasi sebelum mengatur deployment. [Service](config/services.php) · [Mail](config/mail.php) · [Keamanan](SECURITY.md)

## Build, tes, dan pemeriksaan

| Perintah | Efek |
| --- | --- |
| `npm run build` | Build aset Vite. `npm run build:ssr` juga meminta build SSR, dengan kesiapan worker dan entrypoint deployment perlu diverifikasi terpisah. |
| `composer test` | Membersihkan cache konfigurasi, memeriksa Pint, lalu menjalankan Pest. |
| `php artisan test tests/Feature/Customer/ProductListSearchTest.php` | Menjalankan tes terfokus. Tes aplikasi memakai SQLite in-memory dan konfigurasi terisolasi. |
| `npm run lint:check`, `npm run format:check`, `npm run types:check` | Pemeriksaan ESLint, Prettier, dan TypeScript. |
| `composer run ci:check` | Pemeriksaan frontend lalu suite PHP melalui Composer. |

Perintah `composer run lint`, `npm run lint`, dan `npm run format` menulis perbaikan/format. Jalankan secara sengaja pada cakupan yang relevan. [Composer](composer.json) · [Npm](package.json) · [Tes](phpunit.xml)

## Deployment

Workflow GitHub Actions menjalankan lint dan tes. Riwayat Git mencatat penghapusan dua workflow deployment pada `c36e930`. Host produksi, proses publikasi, serta status worker dan scheduler aktif belum terverifikasi. Aplikasi memerlukan webroot `public/`, aset dari sumber yang sama, konfigurasi penyimpanan dan database, queue worker, scheduler, serta kredensial provider. [CI lint](.github/workflows/lint.yml) · [CI tes](.github/workflows/tests.yml) · [Runtime](docs/architecture.md#runtime-dan-operasi)

## Pemecahan masalah lokal

| Gejala | Langkah pertama |
| --- | --- |
| Composer menolak platform PHP | Cocokkan `php --version` dengan lockfile. Perhatikan adanya persyaratan PHP 8.4 pada paket terkunci meski manifest dan satu entri CI menyebut 8.3. |
| SQLite belum tersedia | Periksa path `DB_DATABASE` dan driver yang dipilih. Siapkan file lokal kosong sebelum setup baru. |
| Aset lama atau rute frontend hilang | Gunakan Vite lokal atau build ulang setelah perubahan Laravel/frontend. Wayfinder berjalan melalui plugin Vite. |
| Pembayaran atau ongkir tertunda | Periksa konfigurasi sandbox, status pesanan, log yang relevan, dan jadwal rekonsiliasi. `php artisan schedule:list` menampilkan jadwal. |

## Direktori dan dokumentasi

`app/` memuat kode Laravel. `routes/` memuat registrasi endpoint. `resources/js/` dan `resources/css/` memuat frontend. `database/` memuat migrasi serta sumber data awal. `tests/` memuat tes PHP dan JavaScript. `public/` adalah webroot dan lokasi aset. [Panduan agen](AGENTS.md)

| Keperluan | Baca |
| --- | --- |
| Produk | [PRD](prd.md) · [Aturan bisnis](docs/product/BUSINESS-RULES.md) |
| Arsitektur | [Arsitektur](docs/architecture.md) · [Alur sistem](docs/architecture/SYSTEM-FLOW.md) |
| Database | [DBML](db.dbml) · [ERD](docs/database/ERD.md) · [Kamus data](docs/database/DATA-DICTIONARY.md) · [Aturan database](docs/database/DATABASE-RULES.md) |
| UI | [Desain](design.md) · [Sistem desain](docs/ui-ux/DESIGN-SYSTEM.md) · [Spesifikasi halaman](docs/ui-ux/PAGE-SPECIFICATION.md) |
| Engineering | [Standar kode](docs/engineering/CODING-STANDARDS.md) · [Frontend](docs/engineering/FRONTEND-RULES.md) · [Backend](docs/engineering/BACKEND-RULES.md) |
| Keamanan | [Kebijakan](SECURITY.md) · [Autentikasi](docs/security/AUTHENTICATION.md) · [Otorisasi](docs/security/AUTHORIZATION.md) · [Aturan teknis](docs/security/SECURITY-RULES.md) |
| Perubahan dan kontribusi | [Kontribusi](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) |

## Lisensi

Lisensi aplikasi Tumbler memerlukan konfirmasi pemilik. `composer.json` masih membawa metadata MIT dari `laravel/react-starter-kit`, tanpa berkas lisensi proyek yang menetapkan cakupan dan pemilik hak. [Manifest](composer.json)
