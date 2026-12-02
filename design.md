# Desain storefront AxeGear

Panduan visual untuk katalog AxeGear dan bingkai toko yang dipakai bersama. Acuan tata letak, tipografi, warna, dan keadaan interaktif adalah halaman katalog GogoLynzz. Gunakan logo, inventori, foto, harga, kebijakan, dan kontak AxeGear. [GogoLynzz Products](https://gogolynzz.com/products)

## Warna dan tipografi

| Peran | Nilai | Pemakaian |
| --- | --- | --- |
| Putih | #FFFFFF | Kanvas, chip, drawer |
| Hangat | #F9F8F6 | Pengumuman, input filter, latar foto dan panel keranjang |
| Hitam | #0A0A0A | Judul, tombol primer, chip aktif, footer |
| Teks | #2C2C2C | Navigasi dan isi |
| Redup | #6E6558 | Breadcrumb, jumlah produk, harga awal |
| Garis | #E8E3DC | Pemisah, batas input, chip |
| Anggur | #8A2020 | Harga promo, indikator diskon, tautan unggulan |
| Merah gelap | #75060F | Pita Sale dan aksen chip Promo |
| Emas gelap | #8A6D1F | Label produk dan aksen di permukaan terang |
| Emas terang | #D8AE30 | Garis dan aksen tautan footer |
| Hijau | #1DCA61 | Tombol layanan pelanggan |

- **Cormorant Garamond 500** untuk wordmark dan judul katalog. Judul memakai huruf kapital dan tinggi baris 1,05. Ukurannya 26–34 px di mobile, lalu mengikuti 5vw hingga batas 52 px mulai 768 px.
- **Jost** untuk navigasi, pencarian, filter, chip, harga, kartu, dan footer. Pakai bobot 400 untuk teks biasa, 500 untuk nama produk dan chip, serta 600–700 untuk label dan tindakan.
- **Inter** sebagai font dasar bingkai toko. Halaman toko yang memakai gaya isi sendiri tetap mendapat font yang disetel oleh halaman tersebut.

## Bingkai toko

- Gunakan kontainer maksimum 1280 px, termasuk gutter 24 px hingga tablet dan 32 px mulai 1024 px. Bar pengumuman hangat setinggi 47 px berjalan secara horizontal di atas header.
- Header melekat di atas saat halaman digulir. Baris 92 px menempatkan logo dan wordmark di kiri serta ikon akun, wishlist, dan keranjang di kanan. Menu teks tampil mulai 1024 px. Pencarian menjadi baris sendiri di bawah 768 px.
- Buka menu mobile dari kiri dengan lebar hingga 320 px. Keranjang terbuka dari kanan dengan lebar hingga 420 px. Letakkan daftar item dan keadaan kosong di tengah, subtotal dan tindakan di bawah.
- Footer hitam memakai empat kolom mulai 768 px, lalu bertumpuk di mobile. Urutkan identitas AxeGear, kategori, bantuan, dan layanan pelanggan. Tampilkan koleksi populer di bawah garis emas, diikuti informasi hak cipta.
- Letakkan tombol layanan pelanggan di kanan bawah. Gunakan WhatsApp jika nomor toko tersedia dan valid. Arahkan ke halaman kontak jika nomor belum terisi.

## Katalog

- Mulai dengan breadcrumb, judul, dan jumlah hasil. Letakkan chip urutan lebih dulu, lalu chip kategori dalam baris tersendiri. Chip kategori aktif berisi hitam. Chip urutan aktif memakai garis hitam ganda. Di bawah 768 px kedua baris bergulir secara horizontal.
- Mulai 1024 px, tempatkan sidebar sticky 240 px di kiri dengan jarak 48 px ke hasil. Di bawahnya, pakai tombol Filter yang membuka panel kiri hingga 340 px. Susun kontrol Cari, Ketersediaan, lalu Harga. Harga memakai dua batas rupiah dan tombol Terapkan.
- Gunakan dua kolom kartu di bawah 640 px dan tiga kolom mulai 640 px. Jarak kolom 12 px pada mobile, 16 px mulai 768 px, dan 24 px mulai 1024 px. Jarak baris desktop 48 px.
- Foto produk memakai potongan cover rasio 1 : 1,22 dengan sudut 10 px di mobile dan 12 px di layar lebih lebar. Tempatkan label produk di kiri atas, pita Sale di kiri dan diskon di kanan bawah. Wishlist berupa tombol bulat di kiri bawah pada mobile dan kanan atas mulai 768 px. Produk habis memakai foto redup dan stempel di tengah.
- Di bawah foto, tampilkan kategori, nama kapital, harga efektif, dan harga awal tercoret jika ada diskon. Tombol Pilih Varian membuka halaman detail. Produk habis menampilkan label Stok Habis. Tombol memenuhi lebar kartu pada mobile.
- Tampilkan posisi halaman di kanan toolbar. Paginasi memakai tombol bulat dengan maksimal dua nomor di tiap sisi halaman aktif. Pada lebar di bawah 480 px, gunakan ikon untuk tombol sebelumnya dan berikutnya.
- Jumlah, status barang, badge, dan diskon berasal dari katalog aktif. Keadaan tanpa hasil memakai pesan singkat dan tindakan reset jika filter aktif.

## Interaksi dan verifikasi

- Pertahankan fokus yang terlihat, label aksesibel untuk tombol ikon, fokus di dalam drawer, dan penutupan via Escape. Hormati preferensi reduced motion. Izinkan gulir horizontal pada baris chip mobile.
- Bandingkan tangkapan layar browser dengan referensi pada 1440×900, 768×1024, dan 390×844. Ukur posisi, spasi, warna, tipografi, ukuran foto, serta keadaan drawer. Perhitungkan perubahan pembungkusan dari nama dan jumlah kategori AxeGear.
