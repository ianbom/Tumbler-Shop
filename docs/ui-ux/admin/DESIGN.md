# Desain admin Kenkay

Panduan ini berlaku untuk seluruh halaman `/admin/*`, termasuk profil dan keamanan. Acuan visualnya adalah tema terang bawaan [Shadcn E-commerce Dashboard](https://react-ecommerce-dashboard.shadcnadmin.com/). Ikuti komposisi, ukuran, tipografi, jarak, bentuk, dan interaksi demo. Gunakan palet serta logo Kenkay, bahasa Indonesia, dan data toko yang tersedia.

**Status per 16 Desember 2026.** Ini spesifikasi untuk perombakan berikutnya. Halaman saat ini tetap memakai Funnel Sans dan Funnel Display. Pemisahan CSS mempertahankan tampilan tersebut. [Sistem desain bersama](../DESIGN-SYSTEM.md) mencatat kondisi saat ini. [Spesifikasi halaman](../PAGE-SPECIFICATION.md) memuat kontrak data dan tindakan yang harus dipertahankan.

## Memilih pola halaman

| Acuan | Penerapan di Kenkay | Susunan |
| --- | --- | --- |
| [Dashboard](https://react-ecommerce-dashboard.shadcnadmin.com/) | Dasbor | Judul dan rentang tanggal, deret metrik, kartu analisis, tabel operasional |
| [Products](https://react-ecommerce-dashboard.shadcnadmin.com/products) | Produk, varian, kategori, stok, banner | Judul dan aksi, ringkasan bila tersedia, pencarian dan filter, tabel dengan gambar |
| [Orders](https://react-ecommerce-dashboard.shadcnadmin.com/orders) | Pesanan, pembayaran, pengiriman, log | Filter periode dan status, daftar transaksi, detail dengan riwayat dan aksi sesuai status |
| [Customers](https://react-ecommerce-dashboard.shadcnadmin.com/customers) | Pelanggan, pengguna admin, penerima notifikasi | Identitas dan kontak, filter, tabel, menu per baris |
| [Analytics](https://react-ecommerce-dashboard.shadcnadmin.com/analytics) | Laporan dan insight wishlist | Periode, metrik agregat, grafik, rincian data |
| [Settings](https://react-ecommerce-dashboard.shadcnadmin.com/settings) | Pengaturan, profil, keamanan, formulir katalog dan pemasaran | Judul dan aksi simpan, navigasi bagian jika diperlukan, kelompok bidang dengan deskripsi |

Gunakan pola daftar dan formulir terdekat untuk modul lain. Pertahankan tautan Wayfinder, hak akses, parameter filter, validasi, dan tindakan yang tersedia. Hilangkan elemen contoh tanpa padanan, seperti unduhan template, pilihan tema, target penjualan, atau penjualan per negara. Jangan mengarang data, persentase perubahan, atau kontrol yang belum berfungsi.

### Komposisi dasbor

1. Letakkan judul di kiri dan filter periode dari `filters` di kanan. Susun vertikal saat ruang sempit.
2. Tampilkan `summary` dalam satu kartu penuh dengan pemisah antarangka. Pertahankan tujuan tautan setiap metrik.
3. Gunakan dua kolom untuk `salesChart` dan satu kolom untuk `paymentSummary` serta `shippingSummary` yang ditumpuk.
4. Tampilkan `attentionOrders` sebelum `recentOrders`. Tempatkan `lowStockVariants` di samping tabel pesanan jika ruang mencukupi. Pada layar kecil, pertahankan urutan baca tersebut.

## Warna Kenkay

Gunakan token semantik Tailwind. Nilai bersama berasal dari [palet toko](../../../design.md#warna-dan-tipografi). Gunakan satu tema terang, termasuk saat sistem operasi memilih tema gelap.

| Token CSS | Nilai | Penggunaan |
| --- | --- | --- |
| `--primary`, `--ring`, `--chart-1` | `#B91C3C` | Aksi utama, teks navigasi aktif, fokus, seri utama |
| `--primary-hover`, `--primary-active`, `--chart-2` | `#8F1730` | Hover, tekan, seri pembanding |
| `--primary-soft`, `--accent`, `--sidebar-accent` | `#FFF1F4` | Pilihan aktif, sorotan baris dan menu |
| `--background`, `--card`, `--popover`, `--sidebar`, `--primary-foreground` | `#FFFFFF` | Permukaan dan isi tombol utama |
| `--foreground`, `--card-foreground` | `#261B20` | Judul, isi, angka |
| `--muted-foreground` | `#71565D` | Keterangan, label sumbu, breadcrumb |
| `--input` | `#9D6C78` | Garis kontrol |
| `--border` | 25% garis kontrol dalam putih | Pemisah dekoratif |
| `--canvas` | 35% pink muda dalam putih | Bidang di belakang kartu |

Gunakan badge dengan teks dan ikon untuk membedakan berhasil, tertunda, gagal, dan informasi. Pertahankan warna semantik status yang sudah dipakai modul. Hindari teks putih pada latar peringatan yang terang. Merah pada putih memiliki kontras 6,37:1. Pink muda pada putih hanya 1,10:1 sehingga pilihan aktif juga perlu tanda centang, teks tebal, atau garis yang terlihat.

## Ukuran dan tipografi target

Pengukuran dari demo di Chrome pada 16 Desember 2026. Semua ukuran dalam piksel CSS. Gunakan **DM Sans**, diikuti `ui-sans-serif, system-ui, sans-serif`. Batasi font ini pada admin saat perombakan diterapkan. Gunakan angka tabular untuk nilai uang dan kuantitas.

| Elemen | Ukuran / tinggi baris | Bobot |
| --- | --- | --- |
| Judul halaman | 24 / 32 | 400 |
| Judul kartu | 16 / 24 | 500 |
| Isi kartu, tabel, navigasi, input | 14 / 20 | 400 |
| Tombol | 14 / 20 | 500 |

| Elemen | Geometri |
| --- | --- |
| Sidebar desktop | Lebar 256, tepi menu 8, item tinggi 36, radius 18, padding 8 vertikal dan 12 horizontal |
| Header | Tinggi 56, melekat di atas, garis bawah tipis, latar transparan dengan blur seperti demo |
| Konten | Padding 16, jarak antarbagian dan kolom 16 |
| Kartu | Radius 26, padding standar 24, jarak judul ke deskripsi 6. Tabel dan deret metrik memakai lebar penuh dengan padding pada sel |
| Tombol standar | Tinggi 36, padding horizontal 12, jarak ikon ke label 6, radius 26 |
| Input dan pencarian | Tinggi 36, radius 22, padding horizontal 12, ruang kiri 36 bila memakai ikon |
| Tabel | Header tinggi 48. Tinggi baris mengikuti isi, sekitar 73 untuk produk bergambar dan 65 untuk pelanggan pada demo |

### Perilaku responsif

- **Di bawah 768 px** gunakan satu kolom. Buka sidebar sebagai panel modal dari kiri. Tumpuk metrik dengan pemisah horizontal. Pertahankan padding halaman 16. Pada lebar 390, kartu penuh selebar 358.
- **768–1023 px** tampilkan sidebar desktop yang bisa diciutkan. Pertahankan satu kolom untuk kartu analisis. Simpan preferensi sidebar desktop melalui `sidebar_state`.
- **Mulai 1024 px** gunakan kisi tiga kolom dengan jarak 16. Grafik lebar memakai dua kolom. Deret metrik memakai pemisah vertikal. Pada lebar 1440 dengan sidebar terbuka, konten dimulai di x=272 dan kartu penuh selebar 1152.
- Biarkan toolbar membungkus sesuai ruang. Batasi gulir horizontal pada wadah tabel. Pastikan header yang melekat tidak menutupi kontrol yang menerima fokus.

## Komponen dan interaksi

| Komponen | Aturan |
| --- | --- |
| Navigasi | Logo Kenkay di atas, ikon Lucide di kiri, menu aktif berlabel dan memakai `aria-current`. Saat diciutkan, sediakan nama aksesibel dan tooltip. Header memuat pemicu sidebar, breadcrumb, dan menu akun. |
| Tombol dan menu | Utamakan satu aksi utama per bagian. Aksi sekunder berlatar putih. Beri nama aksesibel pada tombol ikon. Buka menu dengan Enter atau Spasi, navigasikan dengan panah, tutup dengan Escape. |
| Filter dan tab | Gunakan pencarian, select, rentang tanggal, dan tab sesuai parameter backend. Tampilkan pilihan aktif dan cara menghapus filter. Kembalikan paginasi ke halaman pertama ketika filter berubah. |
| Tabel | Sejajarkan angka ke kanan. Pertahankan format rupiah, tanggal lokal, label status, avatar atau thumbnail pengganti, menu baris, jumlah hasil dan paginasi. Gunakan `aria-sort` hanya pada kolom yang dapat diurutkan. |
| Grafik | Gunakan Recharts, label satuan dan periode, legenda, tooltip, serta ringkasan teks. Bedakan seri juga dengan bentuk atau pola. Tampilkan nol sebagai nilai sah dan bedakan dari data tidak tersedia. |
| Formulir | Tempatkan label di atas input, textarea, dan select. Pasangkan checkbox dengan label yang dapat diklik. Hubungkan petunjuk serta pesan kesalahan ke bidang. Pertahankan nilai saat validasi gagal dan arahkan fokus ke kesalahan pertama. |
| Gambar dan editor | Tampilkan pratinjau, batas unggahan dari validasi, dan aksi ganti atau hapus. Pertahankan format Tiptap, isi lama, dan perilaku saat editor dikosongkan. |
| Dialog dan panel samping | Gunakan judul yang jelas, batasi fokus di dalam panel, dan pulihkan fokus ke pemicu saat ditutup. Sebut objek serta dampak tindakan destruktif sebelum konfirmasi. |
| Umpan balik | Gunakan skeleton mengikuti geometri konten saat memuat. Saat menyimpan, tampilkan progres dan cegah pengiriman ganda. Toast mengumumkan hasil, kesalahan bidang tetap terlihat di form. Bedakan data kosong, filter tanpa hasil, dan kegagalan muat dengan aksi pemulihan yang relevan. |

Pertahankan fokus keyboard 2 px dengan jarak 2 px, gunakan garis ke dalam bila terpotong. Jaga kontras teks biasa minimal 4,5:1 dan kontrol penting 3:1. Transisi sidebar mengikuti perubahan lebar. Hormati `prefers-reduced-motion` untuk sidebar, panel dan grafik.

## Batas CSS dan pemeriksaan

[app.css](../../../resources/css/app.css) memuat Tailwind, token Kenkay bersama, dan [admin.css](../../../resources/css/admin.css). Letakkan aturan khusus admin di file kedua. Gunakan `[data-admin-layout]` untuk konten dan `body:has([data-admin-layout])` untuk sidebar, token tema, dialog, menu, dan tooltip yang dirender melalui portal. Hindari override global pada `:root`, `body`, dan primitive UI bersama. Gunakan kembali komponen yang tersedia sebelum membuat komponen khusus.

Saat merombak modul, bandingkan dengan halaman acuan pada lebar 390, 767, 768, 1023, 1024, dan 1440 px dengan zoom 100%. Cocokkan ukuran, garis sejajar, urutan, dan perilaku kontrol. Catat selisih untuk data dan fitur Kenkay. Uji navigasi keyboard, sidebar, portal, form gagal, tabel kosong, dan perpindahan Inertia ke luar admin. Pastikan font dan gaya toko serta autentikasi tetap sama.
