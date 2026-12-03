# Kebijakan Keamanan Tumbler

Ruang lingkup aplikasi mencakup storefront, pengaturan pelanggan, panel admin, API, callback pembayaran DOKU, webhook pengiriman Biteship, serta kode dan konfigurasi yang dikelola Tumbler. Temuan pada batas integrasi dapat dilaporkan kepada pemilik Tumbler melalui kanal privat yang disetujui. Masalah yang sepenuhnya berada pada sistem provider mengikuti proses pelaporan provider.

## Pelaporan privat

Kanal pelaporan resmi dan penanggung jawab masih memerlukan penetapan pemilik. Jika sudah berhubungan dengan pemilik melalui kanal privat yang sah, gunakan kanal tersebut untuk meminta petunjuk penyerahan laporan. Simpan rincian sensitif di kanal privat. Issue atau pull request publik cocok untuk diskusi setelah pemilik menyetujui publikasi.

Sertakan komponen terdampak, versi atau commit jika diketahui, tanggal dan zona waktu pengamatan, dampak yang teramati, serta cara aman menghubungi pelapor. Redaksi data pelanggan, token, kredensial, cookie, dan nomor transaksi atau resi sebelum menyertakan rekaman. Bukti tambahan hanya diperlukan jika dapat diserahkan secara privat dan pemilik telah mengizinkan pengumpulannya.

## Keputusan yang perlu ditetapkan pemilik

| Area | Status |
| --- | --- |
| Kanal resmi dan penanggung jawab | Tujuan privat, personel piket, dan jalur eskalasi perlu ditetapkan. |
| Rilis yang didukung | Versi, cabang, dan deployment yang menerima perbaikan keamanan perlu ditetapkan. |
| Target penanganan | Target konfirmasi penerimaan, triase, pembaruan status, dan perbaikan perlu disepakati. |
| Penyimpanan laporan | Akses, retensi, cara penyimpanan bukti, dan penghapusan perlu disepakati. |
| Pengungkapan terkoordinasi | Persetujuan publikasi, waktu rilis informasi, dan koordinasi dengan provider perlu disepakati. |

Usulan alur penanganan adalah konfirmasi penerimaan secara privat, triase dan penetapan ruang lingkup, perbaikan serta verifikasi, lalu kesepakatan pengungkapan dengan pelapor. Pemilik menetapkan target waktu dan status dukungan sebelum mengumumkannya.

## Referensi teknis

- Identitas, sesi, dan hak akses. [Autentikasi](docs/security/AUTHENTICATION.md) · [Otorisasi](docs/security/AUTHORIZATION.md)
- Batas kepercayaan, data sensitif, webhook, dan pemeriksaan produksi. [Aturan keamanan](docs/security/SECURITY-RULES.md)
- Komponen sistem, penyimpanan, dan aturan perubahan. [Arsitektur](docs/architecture.md) · [Alur sistem](docs/architecture/SYSTEM-FLOW.md) · [Aturan database](docs/database/DATABASE-RULES.md) · [Standar kode](docs/engineering/CODING-STANDARDS.md)
