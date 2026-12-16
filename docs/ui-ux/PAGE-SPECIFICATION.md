# Spesifikasi halaman Tumbler

Inventaris perilaku dari kode storefront AxeGear yang menjadi dasar Tumbler. Untuk spesifikasi adaptasi, gunakan [PRD](../../prd.md), [desain storefront](../../design.md), dan [sistem desain](DESIGN-SYSTEM.md). Untuk aturan harga, stok, transaksi, dan izin, gunakan [aturan bisnis](../product/BUSINESS-RULES.md), [arsitektur](../architecture.md), dan [otorisasi](../security/AUTHORIZATION.md).

## Kontrak umum

- **Cakupan.** 96 pola rute GET/HEAD menuju 81 komponen Inertia unik. Kutipan path menunjukkan pola rute yang didaftarkan. Parameter seperti `{slug}` diisi dengan data yang cocok. Setiap nama komponen menaut ke TSX. Props yang disebut adalah props utama yang dipakai layar. Data yang dibagikan global berlaku lintas tabel.
- **Render.** Laravel merender nama komponen dan props. Blade `app` memasang Inertia. `resources/js/app.tsx` memuat default export dari `pages/{nama}.tsx`. Proses resolver memilih layout dari awalan nama. Storefront memasang layout toko dari halaman.
- **Props bersama.** `auth.user`, flash dan toast, `shop`, serta `sidebarOpen`. `shop` memasok jumlah keranjang dan koleksi unggulan. Kategori dan kontak ditambahkan pada nama rute di luar `admin.*`. Panel keranjang meminta `shopCart` melalui partial reload saat dibuka.
- **Daftar dan form.** Filter yang didukung diambil dari query dan dinormalisasi backend. Paginasi mempertahankan query sesuai layanan. Tabel menampilkan keadaan kosong dan badge teks. Form menampilkan error validasi dan keadaan proses. Middleware, otorisasi objek, dan validasi Laravel menentukan hasil setiap tindakan.
- **Media dan konten.** Sumber gambar mencakup aset lokal, unggahan, dan beberapa URL eksternal. Validasi URL, file, slug, status, dan jadwal berlaku sesuai form. Dokumentasi ini mencatat struktur layar tanpa menyalin data toko atau payload pelanggan.

[Rute web](../../routes/web.php) · [Rute pengaturan](../../routes/settings.php) · [Penyedia Fortify](../../app/Providers/FortifyServiceProvider.php) · [Middleware Inertia](../../app/Http/Middleware/HandleInertiaRequests.php) · [Resolver](../../resources/js/app.tsx)

## Storefront publik

Layout `ShopLayout`. Kebijakan dirender langsung dari route Inertia dan memakai konten statis. Beranda, katalog, dan detail memperoleh data publik terbit dari layanan katalog.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Beranda | `/` | [`welcome`](../../resources/js/pages/welcome.tsx) · `heroBanners`, `heroFilters`, `flashSaleProducts`, `mostLoved`, `homeCategories`, `homePromoCount`, `homeProducts`, `homeSort` | Carousel memakai foto banner desktop dan seluler. Foto koleksi melengkapi carousel jika tersedia kurang dari dua banner bergambar. Carousel berganti setiap lima detik dan menyediakan kontrol sebelumnya, berikutnya, serta jeda. Filter hero mengambil kapasitas dan warna dari SKU aktif berharga pada produk terbit, lalu meneruskan pilihan ke katalog. Grid menampilkan hingga empat kategori pertama. Jika ada produk yang memenuhi syarat, carousel Flash Sale muncul sebelum Best Sellers. Hitung mundur diulang setiap pukul 00.00 WIB tanpa mengubah produk. |
| Katalog | `/list` | [`customer/products/list-product`](../../resources/js/pages/customer/products/list-product.tsx) · `products`, `filters`, `options`, `availabilityCounts` | Pencarian, tipe, kategori, koleksi, ketersediaan, batas harga, urutan, dan paginasi. Hitungan dan hasil kosong mengikuti filter. Query lama `price`, `color`, dan `size` masih diproses backend. |
| Detail produk | `/detail` | [`customer/products/detail-product`](../../resources/js/pages/customer/products/detail-product.tsx) · `product`, `relatedProducts`, `recentProducts` | Query `product={slug}`. Tanpa slug, pilih produk terbit menurut unggulan lalu terbaru. Slug yang tidak cocok menghasilkan 404. Galeri, harga SKU, tombol teks pilihan warna, wishlist, jumlah, stok, keranjang, dan aksi beli. |
| Tentang | `/about` | [`about/index`](../../resources/js/pages/about/index.tsx) | Profil Tumbler, ilustrasi demo, serta tautan ke katalog dan jurnal. |
| Galeri | `/gallery` | [`gallery/index`](../../resources/js/pages/gallery/index.tsx) · `categories`, `images` | Hero dan kategori editorial. Gambar dan kategori berasal dari galeri aktif. Konten dapat memakai aset lokal atau foto eksternal. |
| Jurnal | `/blog` | [`blog/index`](../../resources/js/pages/blog/index.tsx) · `articles`, `categories`, `filters` | Filter `search`, `category`, dan `sort`, lalu paginasi artikel yang terbit. Tampilkan hasil kosong saat filter tidak cocok. |
| Artikel | `/blog/{slug}` | [`blog/show`](../../resources/js/pages/blog/show.tsx) · `article`, `relatedArticles` | Artikel terbit berdasarkan slug dan artikel terkait. Tampilkan metadata artikel, gambar, isi, dan tautan kembali. Artikel yang tidak cocok menghasilkan 404. |
| Kontak | `/contact` | [`contact/index`](../../resources/js/pages/contact/index.tsx) · `contactSettings` | Informasi dan saluran bantuan dari pengaturan situs. Tampilkan kanal yang datanya tersedia. |
| Produk baru | `/new-product` | [`new-product/index`](../../resources/js/pages/new-product/index.tsx) · `page`, `gallery` | Hero promosi, aksi belanja, spesifikasi, cerita, dan galeri aktif dari kampanye aktif. Ketiadaan kampanye aktif menghasilkan 404. |
| Privasi | `/privacy-policy` | [`customer/policy/privacy-policy`](../../resources/js/pages/customer/policy/privacy-policy.tsx) | Isi kebijakan privasi dan saluran kontak. |
| Pengembalian | `/no-return-policy` | [`customer/policy/no-return-policy`](../../resources/js/pages/customer/policy/no-return-policy.tsx) | Ketentuan retur, bantuan untuk barang bermasalah, dan kebijakan penjualan final. Tumbler tidak menyediakan refund dan pesanan tidak dapat dibatalkan setelah pembayaran berhasil. |
| Pengiriman | `/shipping-policy` | [`customer/policy/shipping-policy`](../../resources/js/pages/customer/policy/shipping-policy.tsx) | Ketentuan pengiriman pada storefront. |
| Syarat dan ketentuan | `/terms-conditions` | [`customer/policy/term-condition`](../../resources/js/pages/customer/policy/term-condition.tsx) | Ketentuan penggunaan dan pembelian pada storefront. |

## Akun pembeli

Seluruh rute memakai `auth` dan `verified`. Keranjang dan checkout memasang `ShopLayout`. Enam layar akun memakai `ProfileLayout` dengan header ringkas dan navigasi akun. Dialog alamat memakai fokus modal dan mengembalikan fokus ke kontrol pembuka setelah ditutup.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Profil pembeli | `/my-profile` | [`customer/profile/my-profile`](../../resources/js/pages/customer/profile/my-profile.tsx) · `mustVerifyEmail`, `status`, `defaultAddress`, `user` | Ubah profil dengan `PATCH /my-profile`. Form mendukung perubahan foto profil dan menampilkan alamat utama jika tersedia. Kesalahan data muncul di form. |
| Alamat | `/address` | [`customer/manage-address/manage-address`](../../resources/js/pages/customer/manage-address/manage-address.tsx) · `addresses`, `redirectTo` | Daftar, tambah, ubah, dan hapus alamat. Pilih area Biteship, koordinat pada peta, dan alamat utama. `redirectTo` mendukung alur kembali dari pengelolaan alamat checkout. |
| Wishlist | `/wishlist` | [`customer/wishlist/my-wishlist`](../../resources/js/pages/customer/wishlist/my-wishlist.tsx) · `wishlistItems`, `summary` | Daftar produk tersimpan dan ringkasan. Tautkan ke detail, hapus entri, dan tampilkan keadaan kosong. |
| Keranjang | `/my-cart` | [`customer/cart/my-cart`](../../resources/js/pages/customer/cart/my-cart.tsx) · `cartItems`, `summary`, `suggestedProducts` | Ubah kuantitas, hapus baris, tampilkan subtotal, status ketersediaan, produk saran, dan aksi checkout. Tangani stok yang berubah dan keranjang kosong. |
| Checkout | `/checkout` | [`customer/checkout/checkout`](../../resources/js/pages/customer/checkout/checkout.tsx) · `addresses`, `appliedVoucher`, `cartItems`, `defaultAddressId`, `selectedShippingRate`, `storeLocation`, `summary` | Keranjang kosong mengalihkan ke keranjang. Pembeli tanpa alamat dialihkan ke pengelolaan alamat dengan tujuan kembali ke checkout. Pilih alamat dan tarif kurir, voucher, catatan, serta persetujuan. Ringkasan biaya berubah sesuai respons server. Tampilkan ongkir memuat/kosong, barang bermasalah, error, dan pengiriman pesanan berjalan. |
| Daftar pesanan | `/my-order` | [`customer/order/my-order`](../../resources/js/pages/customer/order/my-order.tsx) · `orders`, `filters` | Daftar dan filter pesanan pengguna. Status pembayaran/pengiriman, jumlah, ringkasan, dan tautan detail. |
| Detail pesanan | `/my-order/{order}` | [`customer/order/detail-order`](../../resources/js/pages/customer/order/detail-order.tsx) · `order`, `supportPhone` | Item snapshot, biaya, status, pembayaran DOKU, dan pelacakan bila tersedia. Lanjutkan pembayaran jika URL masih tersedia, serta polling saat menunggu. |
| Notifikasi | `/notifications` | [`customer/notification/list-notification`](../../resources/js/pages/customer/notification/list-notification.tsx) · `notifications` | Daftar notifikasi milik pengguna dengan keadaan terbaca/belum dibaca. Tandai notifikasi tertentu atau semua sebagai dibaca. |

## Autentikasi Fortify

Ketujuh halaman memakai `AuthLayout` bertema Tumbler. Form satu kolom tampil pada layar kecil. Desktop menampilkan panel ilustrasi di samping form. Masuk, daftar, lupa/reset kata sandi, dan tantangan 2FA berawal dari rute tamu. Verifikasi email dan konfirmasi kata sandi memerlukan sesi autentikasi.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Masuk | `/login` | [`auth/login`](../../resources/js/pages/auth/login.tsx) · `status`, `canResetPassword`, `canRegister` | Email, kata sandi, ingat sesi, kesalahan autentikasi, opsi reset, registrasi, dan akses Google OAuth. |
| Daftar | `/register` | [`auth/register`](../../resources/js/pages/auth/register.tsx) | Form nama, email, kata sandi dan konfirmasi. Validasi Fortify dan tindakan menuju halaman masuk. |
| Lupa kata sandi | `/forgot-password` | [`auth/forgot-password`](../../resources/js/pages/auth/forgot-password.tsx) · `status` | Kirim tautan reset ke email. Tampilkan status pengiriman dan kesalahan bidang. |
| Reset kata sandi | `/reset-password/{token}` | [`auth/reset-password`](../../resources/js/pages/auth/reset-password.tsx) · `token`, `email` | Gunakan token URL dan email. Kirim kata sandi baru beserta konfirmasi. |
| Verifikasi email | `/email/verify` | [`auth/verify-email`](../../resources/js/pages/auth/verify-email.tsx) · `status` | Kirim ulang tautan verifikasi dan tampilkan notifikasi status. Pengguna juga dapat keluar dari sesi. |
| Konfirmasi kata sandi | `/user/confirm-password` | [`auth/confirm-password`](../../resources/js/pages/auth/confirm-password.tsx) | Minta kata sandi untuk melanjutkan aksi yang memerlukan konfirmasi. |
| Tantangan 2FA | `/two-factor-challenge` | [`auth/two-factor-challenge`](../../resources/js/pages/auth/two-factor-challenge.tsx) | Masukkan OTP atau kode pemulihan sesuai mode. Tampilkan error dan cegah pengiriman berulang saat memproses. |

## Pengaturan akun

Resolver memakai `AppLayout` dan `SettingsLayout`. URL profil dan keamanan berawalan `/admin/settings/`, dengan middleware yang ditetapkan terpisah di `routes/settings.php`.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Profil pengaturan | `/admin/settings/profile` | [`settings/profile`](../../resources/js/pages/settings/profile.tsx) · `mustVerifyEmail`, `status` | `auth`. Form nama/email, status verifikasi dan penghapusan akun. Form update dan hapus menuju `/settings/profile`. |
| Keamanan | `/admin/settings/security` | [`settings/security`](../../resources/js/pages/settings/security.tsx) · `canManageTwoFactor`, `requiresConfirmation`, `twoFactorEnabled` | `auth` dan `verified`. Ubah kata sandi. Kelola konfigurasi 2FA, QR, konfirmasi, dan kode pemulihan saat fitur aktif. |
| Tampilan | `/settings/appearance` | [`settings/appearance`](../../resources/js/pages/settings/appearance.tsx) | `auth` dan `verified`. Pilihan terang, gelap, dan sistem tampil. Hook hanya menyimpan dan menerapkan terang. |

## Admin · katalog dan stok

Layout `AppLayout` memakai header dan sidebar bertema Tumbler. Rute di bagian admin memakai grup `auth`, `admin`, dan `admin.activity`. Panel/tabel katalog berbagi badge produk, thumbnail, paginasi, dan keadaan kosong.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Dasbor | `/admin/dashboard` | [`admin/dashboard`](../../resources/js/pages/admin/dashboard.tsx) · `filters`, `summary`, `salesChart`, `attentionOrders`, `recentOrders`, `lowStockVariants`, `paymentSummary`, `shippingSummary` | Filter rentang waktu. Ringkasan, grafik penjualan, pesanan yang perlu perhatian, stok rendah, dan ringkasan pembayaran/pengiriman. |
| Produk | `/admin/products` | [`admin/products/index`](../../resources/js/pages/admin/products/index.tsx) · `products`, `filters`, `options`, `stats` | Pencarian, filter katalog/status, dan paginasi. Ringkasan produk, status, harga, serta jumlah varian dan stok. Parameter filter `search`, `sort`, `direction`, `category_id`, `collection_id`, `status`, `availability`, `is_featured`, `is_new_arrival`, `is_best_seller`. |
| Form produk | `/admin/products/create`, `/admin/products/{product}/edit` | [`admin/products/form`](../../resources/js/pages/admin/products/form.tsx) · `mode`, `product`, `options` | Mode buat/ubah. Identitas dan slug, harga, kategori/koleksi, editor deskripsi, media, varian, dimensi, serta perkiraan pengiriman. Tampilkan error sesuai bidang dan varian. |
| Detail produk admin | `/admin/products/{product}` | [`admin/products/show`](../../resources/js/pages/admin/products/show.tsx) · `product` | Tampilkan produk, harga/status, gambar, dan varian. Tautkan tindakan edit dan pengelolaan katalog. |
| Daftar varian | `/admin/product-variants`, `/admin/products/{product}/variants` | [`admin/product-variants/index`](../../resources/js/pages/admin/product-variants/index.tsx) · `variants`, `product`, `filters`, `stats` | Pencarian dan filter SKU/status. Cakupan global atau per produk berbagi view. Tampilkan stok tersedia dan jalan ke penyesuaian stok. Parameter filter `search`, `status`. |
| Form varian | `/admin/product-variants/create`, `/admin/product-variants/{productVariant}/edit` | [`admin/product-variants/form`](../../resources/js/pages/admin/product-variants/form.tsx) · `mode`, `variant`, `products`, `selectedProductId` | Produk, SKU, warna, kapasitas `size`, harga, stok, berat, dimensi, dan gambar. Estimasi ongkir memakai dimensi SKU. |
| Kategori | `/admin/categories` | [`admin/categories/index`](../../resources/js/pages/admin/categories/index.tsx) · `categories`, `filters`, `stats` | Cari/filter kategori dan tampilkan ringkasan, jumlah produk, dan status aktif. Parameter filter `search`, `status`. |
| Form kategori | `/admin/categories/create`, `/admin/categories/{category}/edit` | [`admin/categories/form`](../../resources/js/pages/admin/categories/form.tsx) · `mode`, `category` | Nama, slug, gambar, pengurutan, dan status aktif. |
| Koleksi | `/admin/collections` | [`admin/collections/index`](../../resources/js/pages/admin/collections/index.tsx) · `collections`, `filters`, `stats` | Cari/filter koleksi, status unggulan/aktif, jumlah produk, dan ringkasan. Parameter filter `search`, `status`. |
| Form koleksi | `/admin/collections/create`, `/admin/collections/{collection}/edit` | [`admin/collections/form`](../../resources/js/pages/admin/collections/form.tsx) · `mode`, `collection` | Nama, slug, konten, media/banner, pengurutan, dan status aktif/unggulan. |
| Stok | `/admin/stock` | [`admin/stock/index`](../../resources/js/pages/admin/stock/index.tsx) · `variants`, `filters`, `stats` | Daftar varian dan ringkasan. Cari SKU/produk, filter stok, dan lihat stok, cadangan, serta stok tersedia. Parameter filter `search`, `availability`. |
| Log stok | `/admin/stock/logs` | [`admin/stock/logs`](../../resources/js/pages/admin/stock/logs.tsx) · `logs`, `filters` | Riwayat pergerakan stok dengan pencarian dan filter. Tampilkan varian, jumlah perubahan, dan referensi. Parameter filter `search`, `type`. |
| Penyesuaian stok | `/admin/product-variants/{productVariant}/stock-adjustment` | [`admin/stock/adjustment`](../../resources/js/pages/admin/stock/adjustment.tsx) · `variant` | Varian terpilih, penyesuaian kuantitas, alasan, serta umpan balik validasi. |

## Admin · penjualan, pengiriman, dan pelanggan

Status pada panel berasal dari layanan backend. Aksi yang tampil mengikuti keadaan dan kemampuan yang dikirim pada props.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Pesanan | `/admin/orders` | [`admin/orders/index`](../../resources/js/pages/admin/orders/index.tsx) · `orders`, `filters`, `options`, `stats` | Pencarian dan filter status/periode. Ringkasan serta tabel pembeli, total, pembayaran, pesanan, dan pengiriman. Parameter filter `search`, `sort`, `direction`, `payment_status`, `order_status`, `shipping_status`, `date_from`, `date_to`. |
| Detail pesanan admin | `/admin/orders/{order}` | [`admin/orders/show`](../../resources/js/pages/admin/orders/show.tsx) · `order` | Item, alamat, status, timeline, catatan, dan kemampuan yang diizinkan. Form status, catatan, dan pembuatan pengiriman mengikuti keadaan pesanan. |
| Pembayaran | `/admin/payments` | [`admin/payments/index`](../../resources/js/pages/admin/payments/index.tsx) · `payments`, `filters`, `statuses`, `stats` | Cari dan filter pembayaran/status, lihat statistik, metode, referensi, dan total. Parameter filter `search`, `transaction_status`, `payment_method`, `date_from`, `date_to`, `amount_min`, `amount_max`. |
| Detail pembayaran | `/admin/payments/{payment}` | [`admin/payments/show`](../../resources/js/pages/admin/payments/show.tsx) · `payment` | Transaksi, status, log terkait, dan sinkronisasi status provider. |
| Log pembayaran | `/admin/payment-logs` | [`admin/payment-logs/index`](../../resources/js/pages/admin/payment-logs/index.tsx) · `logs`, `filters` | Cari/filter event pembayaran dan tampilkan status pemrosesan serta referensi. Parameter filter `search`, `provider`, `transaction_status`, `date_from`, `date_to`. |
| Detail log pembayaran | `/admin/payment-logs/{paymentLog}` | [`admin/payment-logs/show`](../../resources/js/pages/admin/payment-logs/show.tsx) · `log` | Event, status, dan payload yang disediakan backend. |
| Pengiriman | `/admin/shipments` | [`admin/shipments/index`](../../resources/js/pages/admin/shipments/index.tsx) · `shipments`, `filters`, `shippingStatuses`, `stats` | Cari/filter pengiriman, tampilkan statistik, kurir, resi, dan status. Parameter filter `search`, `courier_company`, `courier_type`, `shipping_status`, `date_from`, `date_to`. |
| Detail pengiriman | `/admin/shipments/{shipment}` | [`admin/shipments/show`](../../resources/js/pages/admin/shipments/show.tsx) · `shipment`, `shippingStatuses` | Informasi pengiriman, tracking, dan aksi ubah status atau refresh tracking. |
| Log webhook Biteship | `/admin/biteship-webhook-logs` | [`admin/biteship-webhook-logs/index`](../../resources/js/pages/admin/biteship-webhook-logs/index.tsx) · `logs`, `filters` | Tampilkan event, pemrosesan, dan referensi pengiriman. Parameter filter `event_type`, `waybill_id`, `date_from`, `date_to`. |
| Detail log webhook | `/admin/biteship-webhook-logs/{biteshipWebhookLog}` | [`admin/biteship-webhook-logs/show`](../../resources/js/pages/admin/biteship-webhook-logs/show.tsx) · `log` | Event, referensi, status pemrosesan, dan payload. |
| Pelanggan | `/admin/customers` | [`admin/customers/index`](../../resources/js/pages/admin/customers/index.tsx) · `customers`, `filters` | Cari/filter pelanggan. Tampilkan daftar, status akun, dan tautan detail. Parameter filter `search`, `is_active`, `date_from`, `date_to`, `spent_min`, `spent_max`. |
| Detail pelanggan | `/admin/customers/{customer}` | [`admin/customers/show`](../../resources/js/pages/admin/customers/show.tsx) · `customer` | Profil, ringkasan aktivitas/pesanan, dan tindakan status akun. |
| Alamat pelanggan | `/admin/customer-addresses` | [`admin/customer-addresses/index`](../../resources/js/pages/admin/customer-addresses/index.tsx) · `addresses`, `filters` | Daftar dengan pencarian dan filter. Tampilkan pelanggan, alamat, dan penanda utama. Parameter filter `search`, `province`, `city`, `is_default`. |
| Detail alamat | `/admin/customer-addresses/{customerAddress}` | [`admin/customer-addresses/show`](../../resources/js/pages/admin/customer-addresses/show.tsx) · `address` | Alamat, kontak, dan informasi pemilik. Tautan ke form edit. |
| Form alamat admin | `/admin/customer-addresses/{customerAddress}/edit` | [`admin/customer-addresses/form`](../../resources/js/pages/admin/customer-addresses/form.tsx) · `address` | Edit informasi alamat terpilih, status utama dan data lain sesuai validasi. |

## Admin · pemasaran, konten, dan sistem

Daftar mengikuti query filter masing-masing. Form menggunakan field errors dan indikator proses. Cek tombol dan konfirmasi pada komponen layar terkait.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Voucher | `/admin/vouchers` | [`admin/vouchers/index`](../../resources/js/pages/admin/vouchers/index.tsx) · `vouchers`, `filters` | Cari/filter kode dan status. Tampilkan diskon, masa berlaku, penggunaan, dan aksi pengelolaan. Parameter filter `search`, `discount_type`, `is_active`. |
| Flash Sale | `/admin/flash-sales` | [`admin/flash-sales/index`](../../resources/js/pages/admin/flash-sales/index.tsx) · `flashSales`, `products` | Cari nama atau SKU, tambahkan beberapa produk, ganti satu entri atau konfirmasi penghapusan. Entri arsip dan produk yang dihapus secara lunak masih dapat diganti atau dikeluarkan. |
| Form voucher | `/admin/vouchers/create`, `/admin/vouchers/{voucher}/edit` | [`admin/vouchers/form`](../../resources/js/pages/admin/vouchers/form.tsx) · `mode`, `voucher` | Kode, jenis/nilai diskon, batas pesanan/pemakaian, masa aktif, dan status. |
| Notifikasi pembeli | `/admin/notifications` | [`admin/notifications/index`](../../resources/js/pages/admin/notifications/index.tsx) · `notifications`, `filters`, `types` | Filter pencarian, tipe dan status baca. Lihat daftar notifikasi serta penerima. Parameter filter `search`, `type`, `read`. |
| Kirim notifikasi | `/admin/notifications/create` | [`admin/notifications/form`](../../resources/js/pages/admin/notifications/form.tsx) · `customers`, `types` | Pilih penerima dan tipe, lalu isi judul dan pesan sesuai validasi. |
| Penerima email | `/admin/email-notifications` | [`admin/email-notifications/index`](../../resources/js/pages/admin/email-notifications/index.tsx) · `recipients`, `filters` | Cari dan paginasi penerima email. Tambah melalui form di indeks, buka edit atau hapus penerima. Parameter filter `search`. |
| Edit penerima email | `/admin/email-notifications/{emailNotification}/edit` | [`admin/email-notifications/form`](../../resources/js/pages/admin/email-notifications/form.tsx) · `recipient` | Ubah data penerima yang tersimpan dan tampilkan kesalahan validasi. |
| Insight wishlist | `/admin/wishlists` | [`admin/wishlists/index`](../../resources/js/pages/admin/wishlists/index.tsx) · `products`, `filters`, `categories`, `recent` | Cari/filter produk favorit, tampilkan agregat penyimpanan serta aktivitas terbaru. Parameter filter `search`, `category_id`. |
| Banner | `/admin/banners` | [`admin/banners/index`](../../resources/js/pages/admin/banners/index.tsx) · `banners`, `filters`, `placements` | Cari/filter penempatan dan status. Tampilkan jadwal, urutan, serta tautan edit. Parameter filter `search`, `placement`, `is_active`. |
| Form banner | `/admin/banners/create`, `/admin/banners/{banner}/edit` | [`admin/banners/form`](../../resources/js/pages/admin/banners/form.tsx) · `mode`, `banner`, `placements` | Judul, penempatan, CTA, gambar desktop/seluler, urutan, jadwal, dan status. |
| Artikel admin | `/admin/blogs` | [`admin/blogs/index`](../../resources/js/pages/admin/blogs/index.tsx) · `articles`, `categories`, `filters` | Cari/filter kategori atau publikasi. Tampilkan daftar artikel, status, dan aksi edit. Parameter filter `search`, `category`, `status`. |
| Form artikel | `/admin/blogs/create`, `/admin/blogs/{blogArticle}/edit` | [`admin/blogs/form`](../../resources/js/pages/admin/blogs/form.tsx) · `mode`, `article` | Judul/slug, kategori, ringkasan, isi, media, dan status publikasi. |
| Galeri admin | `/admin/gallery` | [`admin/gallery/index`](../../resources/js/pages/admin/gallery/index.tsx) · `images`, `categories`, `filters` | Cari/filter kategori dan status. Tampilkan thumbnail, urutan, dan tautan edit. Parameter filter `search`, `category`, `is_active`. |
| Form galeri | `/admin/gallery/create`, `/admin/gallery/{galleryImage}/edit` | [`admin/gallery/form`](../../resources/js/pages/admin/gallery/form.tsx) · `mode`, `image`, `categories` | Judul, kategori, media, teks alternatif, urutan, dan status. |
| Halaman konten | `/admin/pages` | [`admin/pages/index`](../../resources/js/pages/admin/pages/index.tsx) · `pages`, `filters`, `types` | Cari/filter tipe dan status. Daftar judul, slug, tipe, dan perubahan. Parameter filter `search`, `type`, `is_active`. |
| Form halaman konten | `/admin/pages/create`, `/admin/pages/{page}/edit` | [`admin/pages/form`](../../resources/js/pages/admin/pages/form.tsx) · `mode`, `page`, `types` | Judul, slug, tipe, isi, metadata, dan status publikasi. |
| Kampanye produk baru | `/admin/new-product` | [`admin/new-product/form`](../../resources/js/pages/admin/new-product/form.tsx) · `page`, `galleryImages` | Edit hero dan cerita, gambar, spesifikasi, tautan aksi, galeri berurutan, dan status. |
| Pengaturan toko | `/admin/settings`, `/admin/settings/contact`, `/admin/settings/payment`, `/admin/settings/shipping`, `/admin/settings/store` | [`admin/settings/index`](../../resources/js/pages/admin/settings/index.tsx) · `activeSection`, `sections`, `values` | Seksi toko, pembayaran, dan pengiriman. Kontak ada di seksi toko, termasuk lewat URL `/admin/settings/contact`. Form menyimpan nilai seksi aktif. |
| Pengguna admin | `/admin/admin-users` | [`admin/admin-users/index`](../../resources/js/pages/admin/admin-users/index.tsx) · `admins`, `filters` | Cari admin, tampilkan status dan tautan buat/ubah. Parameter filter `search`. |
| Form pengguna admin | `/admin/admin-users/create`, `/admin/admin-users/{adminUser}/edit` | [`admin/admin-users/form`](../../resources/js/pages/admin/admin-users/form.tsx) · `mode`, `adminUser` | Nama, email, kata sandi sesuai mode, dan status akun. |
| Laporan | `/admin/reports/{type}` | [`admin/reports/index`](../../resources/js/pages/admin/reports/index.tsx) · `type`, `tabs`, `filters`, `options`, `report` | Tab `sales`, `products`, `customers`, `shipments`, `vouchers`. Filter `date_from` dan `date_to`, serta status pembayaran/pesanan atau kategori/koleksi sesuai tipe. Ekspor hasil sebagai CSV. |
| Audit | `/admin/audit-logs` | [`admin/audit-logs/index`](../../resources/js/pages/admin/audit-logs/index.tsx) · `filters`, `logs` | Daftar dan filter jejak tindakan admin, pelaku, aksi, dan waktu. Parameter filter `module`, `action`, `date_from`, `date_to`. |

## Aksi antarmuka tanpa layar tambahan

Path mutasi di bawah berasal dari rute Laravel. Gunakan Wayfinder untuk pemanggilan dari frontend. `{parameter}` adalah nama binding rute.

| Area | Aksi dan rute | Ketentuan |
| --- | --- | --- |
| Keranjang dan detail | `POST /product-variants/{productVariant}/add-to-cart`, `PATCH /cart-items/{cartItem}`, `DELETE /cart-items/{cartItem}` | Kirim SKU terpilih. Kuantitas integer minimal 1, lalu backend memeriksa ketersediaan dan kepemilikan item. |
| Wishlist | `POST /wishlist/{product}`, `DELETE /wishlist/products/{product}`, `DELETE /wishlist/{wishlist}` | Kartu bekerja pada produk. Halaman wishlist juga dapat menghapus entri milik pengguna. |
| Alamat | `GET /biteship/areas`, `POST /address`, `PUT /address/{customerAddress}`, `DELETE /address/{customerAddress}` | Cari area untuk input alamat. Validasi kontak, detail lokasi, dan alamat pengguna. |
| Checkout | `POST /checkout/shipping-rates`, `POST /checkout/shipping-rate`, `POST /checkout/voucher`, `DELETE /checkout/voucher`, `POST /checkout/place-order` | Validasi ulang barang, alamat, opsi kurir, voucher, dan ringkasan transaksi. Checkout membuka URL pembayaran dari hasil server saat tersedia. |
| Pesanan dan notifikasi | `POST /my-order/{order}/cancel`, `POST /notifications/{notification}/read`, `POST /notifications/read-all` | Berlaku untuk data pengguna sendiri. Endpoint pembatalan memeriksa kepemilikan lalu mengembalikan pesan validasi. Layar pesanan saat ini menampilkan status batal. |
| Autentikasi | `POST /login`, `POST /logout`, `POST /register`, `POST /forgot-password`, `POST /reset-password`, `POST /user/confirm-password`, `POST /two-factor-challenge` | Fortify mengelola validasi, sesi, status, serta pembatasan permintaan. |
| Verifikasi dan 2FA | `GET /email/verify/{id}/{hash}`, `POST /email/verification-notification`, `GET /user/confirmed-password-status`, `POST` dan `DELETE /user/two-factor-authentication`, `POST /user/confirmed-two-factor-authentication`, `GET /user/two-factor-qr-code`, `GET /user/two-factor-secret-key`, `GET` dan `POST /user/two-factor-recovery-codes` | Tautan verifikasi bertanda tangan. Pengelolaan 2FA bergantung pada sesi dan persyaratan konfirmasi kata sandi. |
| Profil dan keamanan | `PATCH` dan `DELETE /settings/profile`, `PUT /settings/password` | Gunakan validasi profil, kata sandi saat dibutuhkan, dan rate limit server untuk update kata sandi. |
| Produk admin | `POST /admin/products`, `PUT` dan `DELETE /admin/products/{product}`, `POST /admin/products/{product}/publish`, `POST /admin/products/{product}/archive`, `POST /admin/products/{product}/duplicate`, `POST /admin/products/shipping-estimate` | Validasi data produk, gambar, harga, dan dimensi SKU. Estimasi pengiriman dipanggil dari form SKU, dikecualikan dari `admin.activity`, dan dibatasi 30 kali per menit. |
| Varian dan stok admin | `POST /admin/product-variants`, `PUT` dan `DELETE /admin/product-variants/{productVariant}`, `POST /admin/product-variants/{productVariant}/stock-adjustment` | Validasi SKU, harga, data varian, dan perubahan stok sesuai request/backend. |
| Katalog admin | `POST /admin/categories`, `PUT` dan `DELETE /admin/categories/{category}`, `POST /admin/collections`, `PUT` dan `DELETE /admin/collections/{collection}` | Validasi identitas, slug, unggahan, pengurutan, dan status. |
| Operasional admin | `POST /admin/orders/{order}/status`, `POST /admin/orders/{order}/notes`, `POST /admin/orders/{order}/shipments`, `POST /admin/payments/{payment}/sync`, `POST /admin/shipments/{shipment}/status`, `POST /admin/shipments/{shipment}/refresh-tracking` | Validasi transisi, isi catatan, syarat pengiriman, serta respons integrasi. Gunakan keadaan yang dikirim backend untuk tindakan bersyarat. |
| Pelanggan admin | `POST /admin/customers/{customer}/toggle-active`, `PUT` dan `DELETE /admin/customer-addresses/{customerAddress}` | Perubahan status pelanggan dan pengelolaan alamat. |
| Voucher dan notifikasi admin | `POST /admin/vouchers`, `PUT` dan `DELETE /admin/vouchers/{voucher}`, `POST /admin/notifications`, `POST /admin/email-notifications`, `PUT`, `PATCH` dan `DELETE /admin/email-notifications/{emailNotification}` | Validasi batas voucher, penerima, tipe, pesan, atau alamat email sesuai layar. |
| Flash Sale | `POST /admin/flash-sales`, `PUT` dan `DELETE /admin/flash-sales/{flashSale}` | Tambah dengan `product_ids[]` unik dalam satu transaksi. Ganti dengan `product_id`. Hapus hanya entri Flash Sale. |
| Konten admin | `POST /admin/banners`, `PUT` dan `DELETE /admin/banners/{banner}`, `POST /admin/blogs`, `PUT` dan `DELETE /admin/blogs/{blogArticle}`, `POST /admin/gallery`, `PUT` dan `DELETE /admin/gallery/{galleryImage}`, `POST /admin/pages`, `PUT` dan `DELETE /admin/pages/{page}`, `PUT /admin/new-product` | Ikuti batas validasi unggahan, slug, pengurutan, penempatan, publikasi, dan status yang ditentukan request tiap modul. |
| Sistem admin | `PUT /admin/settings`, `POST /admin/admin-users`, `PUT /admin/admin-users/{adminUser}`, `GET /admin/reports/{type}/export` | Simpan seksi pengaturan, kelola akun admin, dan unduh laporan dari filter. Ekspor menghasilkan berkas. |

[Request pembeli](../../app/Http/Requests/Customer) · [Request admin](../../app/Http/Requests/Admin) · [Layanan katalog publik](../../app/Services/Customer/ProductBrowsingService.php) · [Layanan checkout](../../app/Services/Customer/CheckoutService.php) · [Layanan admin](../../app/Services/Admin) · [Aturan frontend](../engineering/FRONTEND-RULES.md)

## Pengalihan dan batas inventaris

- `GET /dashboard` mengalihkan admin ke `/admin/dashboard` dan pengguna lain ke `/my-profile`. Rute ini memerlukan autentikasi serta verifikasi.
- `/settings` mengalihkan ke `/settings/profile`. Rute tujuan hanya mendaftarkan PATCH dan DELETE. URL formulir profil adalah `/admin/settings/profile`.
- `GET /admin/email-notifications/create` mengalihkan ke indeks penerima. Form tambah berada di indeks.
- `GET /auth/google` memulai OAuth. Callback berada di `GET /auth/google/callback`. Keduanya berada di grup tamu.
- `GET /payments/doku/finish` mengalihkan pembeli terverifikasi ke `/my-order`. Status transaksi berasal dari alur pembayaran backend.
- `AdminPageController` punya tiga template `admin/resource-*` tanpa rute terdaftar. `dashboard.tsx` di akar halaman adalah modul starter. Empat berkas admin untuk komponen bersama/paginasi dan `admin/products/shipping-estimate.tsx` adalah komponen pendukung.
- Rute webhook, JSON, berkas, dan health check dikecualikan dari jumlah layar. Webhook DOKU dan Biteship tercatat pada [rute API](../../routes/api.php).

[Rute web](../../routes/web.php) · [Rute pengaturan](../../routes/settings.php) · [Penerima email](../../app/Http/Controllers/Admin/EmailNotificationController.php#L29) · [Pengalihan DOKU](../../app/Http/Controllers/Customer/DokuFinishController.php) · [Controller admin lama](../../app/Http/Controllers/Admin/AdminPageController.php#L147)

## Target adaptasi dan verifikasi

Pilih warna lalu kapasitas dalam mL pada satu halaman model. SKU, foto cadangan, harga, stok, dan jumlah harus mengikuti kombinasi terpilih. Bedakan kombinasi yang tidak ditawarkan dan SKU aktif yang habis. Pemilih kapasitas dan form admin memakai `size`. Harga kartu katalog dan wishlist mengikuti SKU aktif termurah yang memenuhi filter katalog bila ada. Simpan pilihan SKU yang sama saat menambah ke keranjang dan mencatat pesanan sesuai [desain](../../design.md#rancangan-pilihan-varian) dan [kriteria penerimaan](../../prd.md#kriteria-penerimaan).

Inventaris dicocokkan dengan `route:list --json` pada proses uji terisolasi, pemanggilan render PHP, modul TSX, dan manifest Vite. Pemeriksaan browser dan transaksi memerlukan fixture terisolasi, build sesuai sumber, serta provider yang dipalsukan. Gunakan tes Inertia yang mencakup katalog, checkout, dan rincian pesanan serta ukuran layar dalam rancangan. [Tes katalog](../../tests/Feature/Customer/ProductListSearchTest.php) · [Tes detail](../../tests/Feature/Customer/ProductDetailCartStateTest.php) · [Tes checkout](../../tests/Feature/Customer/CheckoutVoucherShippingTest.php) · [Matriks desain](../../design.md#acuan-visual-dan-verifikasi)
