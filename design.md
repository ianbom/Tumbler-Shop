---
title: "Desain storefront Tumbler"
template: website-design
version: 1.0.0
category: ux-website
status: draft
---

# Desain storefront Tumbler

Tumbler adalah nama kerja toko. Tata letak storefront yang ada menjadi acuan untuk katalog tumbler dan botol minum. [PRD](prd.md) · [Arsitektur](docs/architecture.md)

Rancangan ini menjadi acuan adaptasi Tumbler. Storefront memakai identitas Tumbler dan ilustrasi demo lokal. Lihat [spesifikasi halaman](docs/ui-ux/PAGE-SPECIFICATION.md) untuk rute, layar, dan keadaan yang tersedia, serta [sistem desain](docs/ui-ux/DESIGN-SYSTEM.md) untuk pemakaian palet target dan acuan CSS saat ini. Aturan SKU, stok, dan transaksi dirinci di [aturan bisnis](docs/product/BUSINESS-RULES.md).

## Daftar isi

- [Tujuan situs dan kebutuhan pengunjung](#tujuan-situs-dan-kebutuhan-pengunjung)
- [Alur cerita dan Golden Circle](#alur-cerita-dan-golden-circle)
- [Peta situs dan urutan halaman](#peta-situs-dan-urutan-halaman)
- [Bahasa antarmuka dan tindakan pembelian](#bahasa-antarmuka-dan-tindakan-pembelian)
- [Penemuan halaman dan metadata](#penemuan-halaman-dan-metadata)
- [Sistem visual dan aturan responsif](#sistem-visual-dan-aturan-responsif)
- [Acuan visual dan verifikasi](#acuan-visual-dan-verifikasi)
- [Keputusan yang masih terbuka](#keputusan-yang-masih-terbuka)

## Tujuan situs dan kebutuhan pengunjung

Tujuan utama adalah pembelian. Pengunjung perlu menemukan model yang cocok, memastikan kapasitas dan warna tersedia, lalu melihat rincian biaya sebelum membayar.

| Pengunjung | Informasi yang dibutuhkan | Tindakan utama |
| --- | --- | --- |
| Baru mulai mencari | Jenis produk, contoh pemakaian, dan cara menjelajah katalog | Lihat katalog |
| Membandingkan model | Foto, harga, kapasitas, bahan, jenis tutup, dan ketersediaan | Pilih varian |
| Siap membeli | Varian terpilih, stok, jumlah, dan rincian biaya pesanan | Tambah ke keranjang |
| Sudah membeli | Status pembayaran, status pengiriman, dan kontak toko | Lihat pesanan |

## Alur cerita dan Golden Circle

**Mengapa.** Bantu pembeli menentukan botol minum yang pas untuk rutinitasnya. Foto pembuka beranda memperlihatkan produk dalam pemakaian sehari-hari dan mengarahkan pengunjung ke katalog.

**Bagaimana.** Pembeli menelusuri kategori dan membandingkan model dari foto, harga, dan spesifikasi. Detail produk memperlihatkan skala botol dan bentuk tutup. Informasi pengiriman, kebijakan toko, dan kontak resmi menjawab pertanyaan sebelum pembelian.

**Apa.** Pembeli memilih kapasitas dan warna pada satu halaman model, memeriksa harga dan stok pilihan tersebut, lalu menambahkannya ke keranjang. Tautan bantuan tetap tersedia selama belanja.

## Peta situs dan urutan halaman

| Halaman dan rute acuan | Titik masuk | Urutan isi dan tindakan |
| --- | --- | --- |
| Beranda `/` | Tautan langsung, identitas toko | Foto pembuka dan **Lihat katalog**, kategori, produk terlaris dan produk baru jika datanya tersedia, lalu bantuan dan informasi toko. |
| Katalog `/list` | Beranda, navigasi, pencarian | Breadcrumb, judul dan jumlah hasil, panel filter dengan kategori dan urutan, daftar produk, lalu paginasi. Kartu membawa pengunjung ke detail lewat **Pilih varian**. |
| Detail `/detail?product={slug}` | Kartu katalog, tautan produk | Galeri, nama produk, harga, pilihan varian, stok, jumlah, dan **Tambah ke keranjang**. Spesifikasi, perawatan, pengiriman, dan produk terkait menyusul. |
| Keranjang `/my-cart` | Panel keranjang, navigasi | Foto, nama, kapasitas, warna, jumlah, harga, dan subtotal. Pilih **Lanjut ke checkout** setelah meninjau pesanan. |
| Checkout `/checkout` | Keranjang | Alamat, opsi pengiriman, voucher bila tersedia, rincian biaya, lalu tindakan untuk melanjutkan ke pembayaran. |
| Pesanan `/my-order` dan `/my-order/{order}` | Akun, tautan pascapembelian | Daftar pesanan, ringkasan pembayaran dan pengiriman, lalu informasi pelacakan jika tersedia. |
| Kontak `/contact` dan kebijakan toko | Footer, bantuan belanja | Kontak resmi dan informasi pengiriman, pengembalian, privasi, serta syarat toko. |

### Rancangan pilihan varian

Satu model tampil sebagai satu kartu dan satu halaman detail. Setiap kombinasi kapasitas dalam ml dan warna yang ditawarkan memiliki SKU, harga, dan stok tersedia sendiri. Detail menampilkan pemilih warna diikuti kapasitas dari `size` untuk warna yang dipilih.

- Tampilkan pilihan warna lalu kapasitas dalam dua kelompok berlabel. Tampilkan nama warna sebagai tombol teks. Di galeri, tampilkan foto varian jika tersedia atau gunakan foto model sebagai cadangan.
- Saat kedua pilihan menentukan SKU, tampilkan harga dan stok SKU tersebut. Tampilkan harga awal tercoret hanya ketika ada diskon pada harga yang ditampilkan.
- Tandai kapasitas yang habis dan nonaktifkan tombol opsinya. Daftar kapasitas hanya menampilkan kombinasi yang dijual untuk warna terpilih. Pertahankan pilihan lain agar pembeli dapat mengganti salah satu opsi dengan sengaja.
- Batasi jumlah berdasarkan stok yang masih bisa ditambahkan. Bila stok berubah saat menambah barang, beri pesan di dekat tombol, perbarui ketersediaan, dan pertahankan pilihan pembeli. Tampilkan kapasitas dan warna SKU yang sama pada keranjang, checkout, dan rincian pesanan.

## Bahasa antarmuka dan tindakan pembelian

- **Beranda.** Bantu pengunjung yang baru datang memulai belanja lewat **Lihat katalog**. Pakai istilah yang cocok dengan barang yang dipajang dan tampilkan promo hanya saat data katalog mendukungnya.
- **Katalog.** Bantu pembeli mempersempit hasil lewat label **Cari produk**, **Ketersediaan**, **Harga**, dan **Terapkan**. Saat hasil kosong, gunakan “Tidak ada produk yang cocok.” Tawarkan **Reset filter** jika ada filter aktif.
- **Detail.** Bantu pembeli memeriksa pilihannya sebelum membeli. Gunakan **Kapasitas**, **Warna**, dan **Jumlah**. Umumkan respons berhasil dengan “Produk ditambahkan ke keranjang.” Saat stok berubah, pakai “Stok berubah. Periksa jumlah atau pilih varian lain.”
- **Keranjang dan checkout.** Keranjang kosong menawarkan **Lihat katalog**. Letakkan kesalahan alamat, kurir, dan voucher di dekat kontrol terkait. Pertahankan isian yang masih berlaku saat terjadi kesalahan dan cegah pengiriman ulang saat permintaan berjalan.
- **Pesanan.** Gunakan label status yang menyebut kejadian, seperti **Menunggu pembayaran** atau **Dikirim**, sesuai status pesanan yang diterima.

## Penemuan halaman dan metadata

Gunakan satu H1 per halaman. Gunakan H2 untuk bagian utama dan H3 untuk rincian di bawahnya. Rute pada tabel mengikuti storefront saat ini. Judul dan deskripsi di bawah menjadi acuan konten.

| Halaman | Maksud pengunjung | H1 dan H2 utama | Judul tab dan deskripsi ringkas |
| --- | --- | --- | --- |
| Beranda | Menemukan toko dan jenis produk | H1 Tumbler. H2 Kategori produk, Produk baru, Bantuan belanja. | **Tumbler · Tumbler dan botol minum**. Lihat pilihan tumbler dan botol minum berdasarkan model, kapasitas, dan warna. |
| Katalog | Mencari atau membandingkan produk | H1 Semua produk atau nama kategori. H2 nama produk pada kartu. | **{Judul katalog} · Tumbler**. Jelajahi katalog dan saring produk menurut harga serta ketersediaan. |
| Detail | Menilai satu model sebelum membeli | H1 nama produk. H2 Pilihan varian, Spesifikasi, Perawatan, Pengiriman. | **{Nama produk} · Tumbler**. Ringkas kapasitas, bahan, dan jenis tutup dari spesifikasi yang tersedia. |
| Kontak dan kebijakan | Memeriksa bantuan, ketentuan, atau pengiriman | H1 Kontak atau judul kebijakan. H2 topik bantuan dan ketentuan terkait. | **{Judul halaman} · Tumbler**. Deskripsikan isi dan tujuan halaman. |
| Keranjang, checkout, dan pesanan | Melanjutkan atau meninjau transaksi | H1 Keranjang, Checkout, atau Pesanan saya. H2 ringkasan transaksi dan bagian terkait. | **{Judul halaman} · Tumbler**. Halaman transaksi bersifat pribadi. |

Pratinjau sosial untuk halaman publik memakai judul dan deskripsi halaman. Gunakan foto toko yang disetujui untuk beranda dan katalog, serta foto utama model untuk detail.

## Sistem visual dan aturan responsif

### Warna dan tipografi

Putih mendominasi storefront dan memberi latar netral untuk foto tumbler. Pink muda menandai pengumuman, pilihan aktif, dan ringkasan belanja. Merah mengarahkan pembeli ke tindakan utama. Palet ini berlaku di seluruh halaman dalam bingkai toko, termasuk halaman akun dan checkout.

| Peran | Nilai | Pemakaian |
| --- | --- | --- |
| Putih | `#FFFFFF` | Halaman, header, kartu, galeri, dan teks di atas merah |
| Pink muda | `#FFF1F4` | Bar pengumuman, chip terpilih, serta ringkasan keranjang dan checkout |
| Merah | `#B91C3C` | Tombol utama, harga promo, tautan, dan fokus pada latar terang |
| Merah tua | `#8F1730` | Footer dan hover tombol utama |
| Teks gelap | `#261B20` | Judul dan isi |
| Teks sekunder | `#71565D` | Keterangan, breadcrumb, jumlah hasil, dan harga awal |
| Garis kontrol | `#9D6C78` | Batas input dan kontrol pada latar putih atau pink muda |

Gunakan tombol merah berteks putih untuk **Lihat katalog**, **Tambah ke keranjang**, **Lanjut ke checkout**, dan tindakan pembayaran. Tampilkan harga promo dengan teks merah pada latar terang. Ikuti [aturan warna per komponen](docs/ui-ux/DESIGN-SYSTEM.md#palet-target-storefront-tumbler) untuk fokus, pilihan aktif, dan umpan balik.

- **Cormorant Garamond 500** untuk nama toko dan judul utama halaman. Judul katalog memakai huruf kapital, tinggi baris 1,05, dan ukuran 26–34 px di ponsel. Mulai 768 px gunakan `clamp(34px, 5vw, 52px)`.
- **Jost** untuk navigasi, kontrol form, filter, chip, harga, kartu katalog, dan footer. Gunakan bobot 400 untuk teks biasa, 500 untuk nama produk dan chip, serta 600–700 untuk label dan tindakan.
- **Inter** menjadi font dasar bingkai toko. Halaman dengan gaya isi tersendiri mengikuti tipografi halamannya.

### Bingkai toko dan katalog

- Kontainer maksimum 1280 px dengan gutter 24 px, naik ke 32 px mulai 1024 px. Bar pengumuman pink muda setinggi 47 px berada di atas header putih. Header melekat saat digulir dengan baris utama minimum 92 px. Home, Shop, Kategori, dan Unggulan berjarak 16–24 px pada desktop. Kategori membuka daftar kategori aktif melalui hover, klik, atau keyboard. Di layar yang lebih kecil, daftar kategori dibuka dari panel menu. Pencarian mengisi sisa ruang di desktop, melebar di tablet, dan memakai baris tersendiri di bawah 768 px.
- Menu ponsel muncul dari kiri hingga 320 px. Keranjang muncul dari kanan hingga 420 px, dengan daftar barang atau keadaan kosong di tengah, subtotal dan tindakan di bawah. Footer merah tua berteks putih bertumpuk di ponsel dan memakai empat kolom mulai 768 px. Tombol bantuan merah di kanan bawah mengarah ke WhatsApp bila nomor resmi valid, atau ke kontak toko.
- Pada lebar di bawah 1024 px, tombol **Filter** membuka panel kiri hingga 340 px. Mulai 1024 px, sidebar melekat selebar 240 px dengan jarak 48 px ke hasil. Kedua tampilan menyusun **Cari**, **Ketersediaan**, **Urutkan**, **Kategori**, lalu batas **Harga** dan tombol **Terapkan**. Dropdown urutan dan tautan kategori langsung memperbarui hasil. Kategori aktif memakai latar pink muda, garis merah, dan tanda centang.
- Katalog memakai dua kolom di bawah 640 px dan tiga kolom mulai 640 px. Jarak kolom 12 px, naik ke 16 px mulai 768 px dan 24 px mulai 1024 px. Jarak baris desktop 48 px. Foto kartu berasio 1:1,22 dengan potongan `cover` dan radius 10 px, naik ke 12 px mulai 768 px.
- Letakkan label produk di kiri atas foto, pita promo di kiri, dan persentase diskon di kanan bawah. Tombol wishlist berpindah dari kiri bawah ke kanan atas mulai 768 px. Kartu menampilkan kategori, nama, harga, dan tindakan selebar kartu di ponsel. Model yang seluruh variannya habis memakai foto redup dengan penanda **Stok habis**.
- Letakkan posisi halaman di kanan toolbar. Paginasi memakai tombol bulat dengan maksimal dua nomor di setiap sisi halaman aktif. Di bawah 480 px, gunakan ikon dengan nama aksesibel untuk tindakan sebelumnya dan berikutnya.

### Foto dan spesifikasi produk

- Gunakan foto barang yang dijual. Pada kartu, sisakan ruang di sekitar produk agar badan dan tutup tetap terlihat setelah dipotong. Pada detail, tampilkan tampak utuh, tutup dan bukaan, serta foto skala di tangan atau di meja. Foto tiap warna memakai pencahayaan seragam.
- Tampilkan kapasitas dalam ml, bahan badan dan tutup, dimensi, berat, jenis tutup, serta cara perawatan jika datanya tersedia. Foto yang menyampaikan informasi punya teks alternatif. Sertakan klaim ketahanan suhu, antibocor, atau sertifikasi hanya setelah toko memverifikasinya.

### Aksesibilitas

- Sediakan tautan lompat ke konten, fokus yang terlihat, label untuk ikon, dan penanda pilihan selain warna. Targetkan kontras minimal 4,5:1 untuk teks biasa dan 3:1 untuk teks besar, indikator fokus, dan komponen interaktif.
- Saat panel dibuka, pindahkan fokus ke dalam panel. Tahan urutan Tab di dalam panel, tutup lewat **Escape**, lalu kembalikan fokus ke pemicu. Pada ponsel, usahakan area sentuh 44 × 44 px untuk tindakan utama. Pastikan tombol bantuan tidak menutupi aksi pembelian.
- Hormati `prefers-reduced-motion` pada pengumuman, carousel, dan panel. Umumkan perubahan jumlah hasil, stok, harga, serta respons keranjang secara sopan kepada pembaca layar.

## Acuan visual dan verifikasi

Gunakan beranda, katalog, detail produk, dan bingkai toko di repo sebagai acuan tangkapan layar. Bandingkan proporsi dan pembungkusan teks setelah nama produk, kategori, dan foto tumbler masuk. [Beranda](resources/js/pages/welcome.tsx) · [Katalog](resources/js/pages/customer/products/list-product.tsx) · [Detail](resources/js/pages/customer/products/detail-product.tsx) · [Gaya storefront](resources/css/app.css)

| Ukuran layar | Pemeriksaan browser untuk penerapan |
| --- | --- |
| 390 × 844 | Pencarian satu baris tersendiri, kategori di panel filter, dua kolom kartu, foto utuh pada detail, dan panel tetap dalam layar. Dengan keyboard, buka menu, filter, dan keranjang, lalu periksa fokus saat panel ditutup. |
| 768 × 1024 | Tiga kolom dengan jarak 16 px, panel filter tetap tersedia, serta footer empat kolom. Periksa judul dan kategori panjang serta kontrol yang dapat dicapai lewat Tab. |
| 1440 × 900 | Kontainer maksimum 1280 px, sidebar 240 px, tiga kolom kartu, dan nav desktop. Dengan keyboard, lewati ke konten, jalankan pencarian dan filter, ubah varian serta jumlah, dan teruskan ke keranjang. |

Ulangi alur dengan varian tersedia, stok habis, kombinasi tanpa SKU, dan perubahan stok saat menambah barang. Periksa harga, ketersediaan, fokus, nama kontrol saat dibaca pembaca layar, dan posisi tindakan utama dengan mode gerak berkurang. Pemeriksaan browser ini menjadi kriteria penerimaan saat desain diterapkan.

## Keputusan yang masih terbuka

- Pemilik toko menetapkan nama dan logo final, foto utama, foto per warna, serta gambar pratinjau sosial.
- Tim katalog mengonfirmasi model, daftar kapasitas dan warna, harga, stok per SKU, spesifikasi, serta bukti klaim produk.
- Pemilik toko mengonfirmasi kontak resmi serta naskah kebijakan pengiriman, pengembalian, dan garansi.

Struktur dokumen mengikuti [template website-design BMad v7.1.0](.agents/skills/bmod-method/doc-templates/template-website-design.md).
