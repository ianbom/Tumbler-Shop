# Standar kode Tumbler

Temuan mengikuti konfigurasi dan contoh pada `c36e930`. Standar berstatus **Ditegakkan** ketika alat atau konfigurasi memeriksanya. **Pola repo** adalah konvensi yang berulang dalam sumber. **Usulan** memerlukan penilaian sebelum dijadikan gate. Baca aturan [frontend](FRONTEND-RULES.md), [backend](BACKEND-RULES.md), [database](../database/DATABASE-RULES.md), atau [keamanan](../security/SECURITY-RULES.md) sesuai perubahan.

Metode penemuan yang dipakai adalah menelusuri konfigurasi, memeriksa pola yang berulang, lalu mencatat contoh yang bisa dirujuk sesuai Agent OS Discover Standards. [Agent OS](https://github.com/buildermethods/agent-os)

## Gaya, tipe, dan penamaan

| Area | Aturan | Penegakan dan contoh |
| --- | --- | --- |
| Format umum | UTF-8, LF, newline akhir, indentasi empat spasi. YAML mengatur dua spasi pada kebanyakan berkas. Markdown mengizinkan spasi akhir lewat EditorConfig. | Ditegakkan lewat konfigurasi editor dan atribut Git. [EditorConfig](../../.editorconfig) · [Atribut Git](../../.gitattributes) |
| PHP | Pakai nama kelas `PascalCase`, namespace `App` sesuai direktori, dan method `camelCase`. Beri tipe pada signature dan gunakan `use` untuk dependensi yang dipakai. | Pint memakai preset Laravel. `PlaceOrderRequest` dan `CheckoutService` memperlihatkan pemisahan nama input dari nama method. [Pint](../../pint.json) · [Checkout](../../app/Services/Customer/CheckoutService.php) |
| TypeScript | Tipe ketat. Gunakan import tipe terpisah dan tata grup/alphabetisasi import sesuai ESLint. Definisikan props pada batas halaman dan pakai alias `@/`. Nama file halaman memakai pola yang sudah berlaku, misalnya `detail-product.tsx`. | Ditegakkan oleh TypeScript/ESLint. [TSConfig](../../tsconfig.json) · [ESLint](../../eslint.config.js) · [Detail produk](../../resources/js/pages/customer/products/detail-product.tsx) |
| JSX dan CSS | Prettier memakai kutip tunggal untuk JS, semicolon, lebar 80, empat spasi, dan plugin Tailwind dengan `app.css`. Ikuti pola komponen dan token yang sesuai dengan permukaan aplikasi. | [Prettier](../../.prettierrc) · [Sistem desain](../ui-ux/DESIGN-SYSTEM.md) |
| Rute | Gunakan nama yang terlingkup modul untuk endpoint yang menambah fitur. Pertahankan kontrak rute yang sudah dipakai dan gunakan fungsi Wayfinder pada pemanggil React. | Pola repo. [Rute](../../routes/web.php) · [Plugin Vite](../../vite.config.ts) |
| Data | `snake_case` untuk tabel, kolom, dan banyak field transport Laravel. Bedakan tipe nullable, nilai default, dan relasi yang diwajibkan skema. | Pola repo. [Migrasi](../../database/migrations) · [Kamus data](../database/DATA-DICTIONARY.md) |

## Pemisahan dan penggunaan ulang

- Letakkan akses, validasi, dan respons dekat batas rute/handler, aturan domain pada service atau action yang sudah digunakan, dan relasi/cast di model. Ikuti aliran sebenarnya sebelum memindahkan kode atau menambah abstraksi. [Checkout controller](../../app/Http/Controllers/Customer/CheckoutController.php) · [Form Request](../../app/Http/Requests/Customer/PlaceOrderRequest.php) · [Checkout service](../../app/Services/Customer/CheckoutService.php)
- Gunakan `ResolvesAdminPagination` pada daftar admin yang sudah memakai pilihan `10`, `50`, `100`. Bawa filter kueri saat perpindahan halaman. Ambil pola komponen dan validasi dari modul sejenis sebelum menulis variannya. [Paginasi admin](../../app/Services/Admin/ResolvesAdminPagination.php) · [Daftar voucher](../../app/Services/Admin/VoucherManagementService.php)
- Gunakan binding parameter dan query builder untuk input pencarian/filter. Pilih kolom serta eager-load relasi yang dipakai. Urutkan dan paginate di server untuk daftar yang tumbuh. Catat query bergantung dialek sebagai keterbatasan. [Browsing](../../app/Services/Customer/ProductBrowsingService.php) · [Laporan](../../app/Services/Admin/ReportService.php)
- Gunakan komentar untuk alasan yang perlu dipertahankan, misalnya kontrak urutan lock atau alasan snapshot. Untuk penjelasan panjang gunakan dokumen pemilik kontrak. Saat menemukan pola yang sudah tidak konsisten dengan sumber, catat batasnya dan perbaiki hanya jika masuk cakupan tugas.
- Kelola PHP melalui Composer dan frontend melalui npm serta lockfile terkait. `pnpm-workspace.yaml` tersedia, sementara alur setup dan CI yang terbaca menggunakan npm. Perubahan dependensi memerlukan alasan dan pemeriksaan kompatibilitas. [Composer](../../composer.json) · [Npm](../../package.json) · [CI](../../.github/workflows/tests.yml)

## Validasi, error, dan log

Gunakan `FormRequest` dan `validated()` untuk payload, pemeriksaan akses pada server, dan pesan field-level yang sesuai alur. Pertahankan bentuk error dan redirect yang sudah dikonsumsi UI. Pada log gunakan ID dan informasi diagnostik relevan serta minimalkan payload pengguna. Rincian klasifikasi data ada pada [aturan keamanan](../security/SECURITY-RULES.md). [Validasi checkout](../../app/Http/Requests/Customer/PlaceOrderRequest.php) · [Controller](../../app/Http/Controllers/Customer/CheckoutController.php)

## Tes dan pemeriksaan

- Pest mengikat `TestCase` pada `tests/Feature` dan `RefreshDatabase` dipilih tiap file yang membutuhkannya. Harness memakai SQLite in-memory. Gunakan fake HTTP untuk integrasi dan data buatan, serta verifikasi jalur ditolak yang relevan dengan perubahan. [Pest](../../tests/Pest.php) · [Setup tes](../../phpunit.xml) · [Tes tarif](../../tests/Feature/Customer/BiteshipShippingRateTest.php)
- `tests/*.test.mjs` berisi pemeriksaan JavaScript/kontrak frontend. Cek isi tes sebelum menganggapnya pengujian browser. `package.json` tidak menetapkan skrip `test` frontend. [Tes JavaScript](../../tests) · [Manifest npm](../../package.json)
- Pakai `composer run ci:check` untuk pemeriksaan penuh sesuai lingkungan. Bedakan skrip check dari formatter. Lint historis dalam [changelog](../../CHANGELOG.md) adalah hasil pada waktu dicatat. [Perintah](../../README.md#build-tes-dan-pemeriksaan)
- Standar review kontribusi, pesan commit, dan cabang yang belum dikonfirmasi tinggal di [CONTRIBUTING](../../CONTRIBUTING.md) sebagai usulan. Aturan pengoperasian agen ada di [AGENTS.md](../../AGENTS.md).
