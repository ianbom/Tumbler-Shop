# Kontribusi ke Tumbler

Ikuti penyiapan lokal di [README](README.md). Panduan kerja agen dan matriks bacaan ada di [AGENTS.md](AGENTS.md). Dokumen ini menjelaskan proses kontribusi dan bukti yang perlu dibawa saat review.

## Konvensi yang berlaku

- Gunakan skrip Composer/npm, aturan EditorConfig, dan lint proyek. Nama file, import, struktur data, dan pemisahan UI/backend mengikuti [standar kode](docs/engineering/CODING-STANDARDS.md).
- Pertahankan perubahan yang sudah ada di working tree. Ubah hanya berkas dalam cakupan, pelihara kompatibilitas data, dan gunakan jalur canonical seperti Wayfinder ketika backend dipanggil dari frontend.
- Catat perubahan dan hasil verifikasi di [CHANGELOG.md](CHANGELOG.md). Jika kontrak fitur, schema, atau role berubah, perbarui dokumen pemiliknya dan tautkan dari entri yang relevan.
- Workflow untuk push dan pull request mencantumkan cabang `develop`, `main`, `master`, dan `workos` pada konfigurasi lint. Workflow tes menjalankan build dan Pest. Branch protection, jumlah reviewer, kebijakan merge, dan format commit belum ditetapkan dari bukti lokal. [Workflow lint](.github/workflows/lint.yml) · [Workflow tes](.github/workflows/tests.yml)

## Alur yang diusulkan

Sampai pemilik mengesahkan kebijakan kontribusi, gunakan langkah berikut sebagai `PROPOSED` untuk kolaborasi.

1. Mulai dari cakupan yang dapat diverifikasi. Buat cabang pendek bila menggunakan PR dan pemilik mengizinkannya. `feat/<topik>` atau `fix/<topik>` adalah contoh nama cabang, tanpa gate otomatis.
2. Jaga satu maksud per perubahan. Usulkan pesan commit yang menjelaskan hasil perubahan. Pembuatan commit dan push mengikuti instruksi pemilik untuk tugas terkait.
3. Jalankan pemeriksaan sesuai perubahan. Jalankan `composer run ci:check` bila penilaian penuh diperlukan dan lingkungan mendukungnya. Untuk perubahan dokumentasi cukup verifikasi sumber, tautan, format, dan diff.
4. Di PR, bila digunakan, sertakan masalah, dampak, cakupan tes, batas verifikasi, dan risiko. Reviewer mencocokkan diff dengan PRD/aturan bisnis, memeriksa data serta otorisasi bila relevan, dan membaca hasil pemeriksaan. Persetujuan, merge, atau deployment mengikuti kebijakan pemilik.

## Definition of Done

- [ ] Seluruh persyaratan dalam cakupan terpenuhi di entrypoint normal dan kondisi gagal yang relevan.
- [ ] Validasi, otorisasi, kompatibilitas data lama, serta efek retry diperiksa untuk perubahan yang menyentuhnya.
- [ ] Pemeriksaan dan tes yang relevan dijalankan. Kegagalan dan batas lingkungan dilaporkan terpisah dari hasil yang lulus.
- [ ] Dokumentasi pemilik kontrak tetap selaras. Changelog mencatat perubahan dan hasil verifikasi.
- [ ] Diff akhir berisi pekerjaan terkait saja. Kredensial, data pengguna, dan bukti sensitif dikelola melalui kebijakan keamanan. [Aturan keamanan](docs/security/SECURITY-RULES.md)
