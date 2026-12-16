# Panduan agen Tumbler

Tumbler adalah nama kerja toko botol minum yang diadaptasi dari AxeGear. Gunakan pola storefront dan alur e-commerce yang sudah ada. Target katalog adalah satu halaman produk dengan SKU terpisah untuk setiap kombinasi kapasitas dan warna yang dijual.

<!-- bmad:context -->
<!-- Verified 2026-12-02 against 5c58f98. Managed by bmad-project-context. -->

## Baca sesuai tugas

| Tugas | Dokumen acuan |
| --- | --- |
| Fitur, katalog, atau varian | [PRD](prd.md) · [Aturan bisnis](docs/product/BUSINESS-RULES.md) · [Arsitektur](docs/architecture.md) |
| Alur stok, pembayaran, atau pengiriman | [Aturan bisnis](docs/product/BUSINESS-RULES.md) · [Alur sistem](docs/architecture/SYSTEM-FLOW.md) · [Aturan keamanan](docs/security/SECURITY-RULES.md) |
| Database, model, atau migrasi | [ERD](docs/database/ERD.md) · [Kamus data](docs/database/DATA-DICTIONARY.md) · [Aturan database](docs/database/DATABASE-RULES.md) |
| Login, sesi, atau akun | [Autentikasi](docs/security/AUTHENTICATION.md) · [Aturan keamanan](docs/security/SECURITY-RULES.md) |
| Izin dan kepemilikan | [Otorisasi](docs/security/AUTHORIZATION.md) · [Aturan keamanan](docs/security/SECURITY-RULES.md) |
| UI, konten, atau halaman | [Desain storefront](design.md) · [Desain admin](docs/ui-ux/admin/DESIGN.md) · [Sistem desain](docs/ui-ux/DESIGN-SYSTEM.md) · [Spesifikasi halaman](docs/ui-ux/PAGE-SPECIFICATION.md) · [Aturan frontend](docs/engineering/FRONTEND-RULES.md) |
| Backend atau lintas modul | [Arsitektur](docs/architecture.md) · [Aturan backend](docs/engineering/BACKEND-RULES.md) · [Standar kode](docs/engineering/CODING-STANDARDS.md) |
| Setup, kontribusi, atau informasi keamanan | [README](README.md) · [Kontribusi](CONTRIBUTING.md) · [Kebijakan keamanan](SECURITY.md) |

- Jika `.codegraph/` berisi indeks, gunakan `codegraph_explore` atau `codegraph explore "<simbol atau pertanyaan>"` sebelum pencarian teks atau pembacaan file untuk memahami kode. Gunakan pencarian biasa jika indeks belum tersedia.

## Batas implementasi

- Panel `/admin/*` memakai [desain admin Kenkay](docs/ui-ux/admin/DESIGN.md), data contoh dalam memori dan `resources/css/admin.css`. Jangan impor `admin-old` atau aktifkan rute bisnis arsip selama tahap demo.

- Backend Laravel 13, frontend Inertia 3, React 19, dan TypeScript. Gunakan PHP 8.4+ untuk lockfile saat ini. Rute berawal di `routes/web.php`, `routes/settings.php`, dan `routes/api.php`. Halaman Inertia ada di `resources/js/pages`.
- `resources/js/actions`, `resources/js/routes`, dan `resources/js/wayfinder` adalah hasil Wayfinder. Ubah rute/controller Laravel dan regenerasikan lewat plugin Vite. Gunakan fungsi rute hasil Wayfinder untuk tautan dan form Laravel.
- Browser masuk lewat `resources/js/app.tsx` dan `resources/css/app.css`. Perubahan shared props di `app/Http/Middleware/HandleInertiaRequests.php` memengaruhi semua halaman.
- `@/*` mengarah ke `resources/js/*`. Gunakan top-level type imports dan urutan grup import ESLint. ESLint mengecualikan direktori Wayfinder dan `resources/js/components/ui/*`. Pertahankan pengecualian optimasi Vite untuk `leaflet` dan `react-leaflet` kecuali perilaku peta diuji kembali.
- Dukung kontrak yang dipakai pelanggan dan data lama. Pelihara pemeriksaan akses server, idempotensi, reservasi stok dan voucher, serta snapshot riwayat. Bedakan baseline dari target kapasitas × warna saat memperbarui UI.
- Lindungi perubahan pengguna. Batasi edit pada cakupan dan pertahankan dependensi yang sudah ada. Tindakan terhadap produksi, data destruktif, penambahan dependensi, commit, dan push mengikuti izin yang diberikan untuk tugas terkait. Jaga kredensial dan data pribadi di luar diff serta laporan.

## Setup dan verifikasi

- `composer run setup` menyiapkan lingkungan lokal baru. Perintah ini memasang dependensi, membuat key, menjalankan migrasi, dan membangun aset. `composer run dev` menjalankan Laravel, Vite, worker antrean, dan scheduler. `npm run build` membangun aset, termasuk setelah perubahan kontrak Wayfinder. [Setup](README.md#menjalankan-di-lokal)
- Checkout memakai DOKU dan Biteship. Rujuk `.env.example` serta `config/services.php` untuk nama konfigurasi. Gunakan HTTP fake untuk tes aplikasi yang menyentuh provider.
- `composer run ci:check` menjalankan ESLint, Prettier, TypeScript, Pint, dan Pest. Gunakan `composer test` untuk sisi PHP. Untuk satu kasus gunakan `php artisan test --filter="nama tes"`.
- Tes Pest memakai SQLite in-memory, array cache/session/mail, dan antrean sinkron. Aktifkan `RefreshDatabase` di tes yang memerlukan isolasi database. Untuk frontend gunakan `npm run lint:check`, `npm run format:check`, dan `npm run types:check`.
- Terapkan formatter secara sengaja. `composer run lint` menjalankan Pint, `npm run lint` memperbaiki temuan ESLint, dan `npm run format` menulis ulang file yang cocok di `resources/`.

<!-- /bmad:context -->

## Definition of Done

- Verifikasi melalui entrypoint normal serta kondisi gagal yang relevan. Catat pemeriksaan yang lulus, yang gagal, dan yang belum dijalankan.
- Perbarui dokumen pemilik kontrak yang berubah. Tandai persyaratan target, perbedaan implementasi, dan hal yang belum terverifikasi.
- Periksa diff akhir, tautan, dan lingkup berkas. Catat perubahan serta hasil pemeriksaan di [changelog](CHANGELOG.md).

## BMad di Codex

- Dalam sesi Codex baru, gunakan `$bmad` untuk status dan memilih workflow. Untuk pembaruan instruksi repo gunakan `$bmad-project-context`. Untuk revisi produk, UX, atau arsitektur, sebutkan dokumen yang relevan dari daftar di atas.
- BMad Core Tools dan Method dipasang per proyek. Konfigurasi tim berada di `_bmad/config.toml`. Simpan artefak kerja BMad di `_bmad-output/`. Perbarui dokumen yang ditautkan di atas saat keputusan menjadi acuan proyek.
- Periksa instalasi dengan `npx --yes bmad-method@7.1.0 status`.

## Catatan perubahan

Setiap selesai mengubah repo, catat perubahan di bagian **Unreleased** pada [CHANGELOG.md](CHANGELOG.md). Sertakan tanggal pengerjaan, area yang terdampak, alasan bila relevan, dan hasil verifikasi yang dijalankan.
