# Spesifikasi halaman Tumbler

Inventaris perilaku dari kode storefront AxeGear yang menjadi dasar Tumbler. Untuk spesifikasi adaptasi, gunakan [PRD](../../prd.md), [desain storefront](../../design.md), dan [sistem desain](DESIGN-SYSTEM.md). Untuk aturan harga, stok, transaksi, dan izin, gunakan [aturan bisnis](../product/BUSINESS-RULES.md), [arsitektur](../architecture.md), dan [otorisasi](../security/AUTHORIZATION.md).

## Kontrak umum

- **Cakupan.** Kutipan path menunjukkan pola rute yang didaftarkan. Parameter seperti `{slug}` diisi dengan data yang cocok. Setiap nama komponen menaut ke TSX. Props yang disebut adalah props utama yang dipakai layar. Aturan props dan mutasi bisnis berikut berlaku di luar demo admin.
- **Render.** Laravel merender nama komponen dan props. Blade `app` memasang Inertia. `resources/js/app.tsx` memuat default export dari `pages/{nama}.tsx`. Proses resolver memilih layout dari awalan nama. Storefront memasang layout toko dari halaman.
- **Props bersama.** `auth.user`, flash dan toast, `shop`, serta `sidebarOpen`. `shop` memasok jumlah keranjang. Kategori dan kontak ditambahkan pada nama rute di luar `admin.*`. Panel keranjang meminta `shopCart` melalui partial reload saat dibuka.
- **Daftar dan form.** Filter yang didukung diambil dari query dan dinormalisasi backend. Paginasi mempertahankan query sesuai layanan. Tabel menampilkan keadaan kosong dan badge teks. Form menampilkan error validasi dan keadaan proses. Middleware, otorisasi objek, dan validasi Laravel menentukan hasil setiap tindakan.
- **Media dan konten.** Sumber gambar mencakup aset lokal, unggahan, dan beberapa URL eksternal. Validasi URL, file, slug, status, dan jadwal berlaku sesuai form. Dokumentasi ini mencatat struktur layar tanpa menyalin data toko atau payload pelanggan.

[Rute web](../../routes/web.php) · [Rute pengaturan](../../routes/settings.php) · [Penyedia Fortify](../../app/Providers/FortifyServiceProvider.php) · [Middleware Inertia](../../app/Http/Middleware/HandleInertiaRequests.php) · [Resolver](../../resources/js/app.tsx)

## Storefront publik

Layout `ShopLayout`. Kebijakan dirender langsung dari route Inertia dan memakai konten statis. Beranda, katalog, dan detail memperoleh data publik terbit dari layanan katalog.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Beranda | `/` | [`welcome`](../../resources/js/pages/welcome.tsx) · `heroBanners`, `heroFilters`, `flashSaleProducts`, `mostLoved`, `homeCategories`, `homePromoCount`, `homeProducts`, `homeSort` | Carousel memakai foto banner desktop dan seluler. Foto cadangan melengkapi carousel jika tersedia kurang dari dua banner bergambar. Carousel berganti setiap lima detik dan menyediakan kontrol sebelumnya, berikutnya, serta jeda. Filter hero mengambil kapasitas dan warna dari SKU aktif berharga pada produk terbit, lalu meneruskan pilihan ke katalog. Grid menampilkan hingga empat kategori pertama. Jika ada produk yang memenuhi syarat, carousel Flash Sale muncul sebelum Best Sellers. Hitung mundur diulang setiap pukul 00.00 WIB tanpa mengubah produk. |
| Katalog | `/list` | [`customer/products/list-product`](../../resources/js/pages/customer/products/list-product.tsx) · `products`, `filters`, `options`, `availabilityCounts` | Pencarian, tipe, kategori, ketersediaan, batas harga, urutan, dan paginasi. Hitungan dan hasil kosong mengikuti filter. Query lama `price`, `color`, dan `size` masih diproses backend. |
| Detail produk | `/detail` | [`customer/products/detail-product`](../../resources/js/pages/customer/products/detail-product.tsx) · `product`, `relatedProducts`, `recentProducts` | Query `product={slug}`. Tanpa slug, pilih produk terbit menurut unggulan lalu terbaru. Slug yang tidak cocok menghasilkan 404. Galeri, harga SKU, tombol teks pilihan warna, wishlist, jumlah, stok, keranjang, dan aksi beli. |
| Tentang | `/about` | [`about/index`](../../resources/js/pages/about/index.tsx) | Profil Tumbler, ilustrasi demo, serta tautan ke katalog. |
| Kontak | `/contact` | [`contact/index`](../../resources/js/pages/contact/index.tsx) · `contactSettings` | Informasi dan saluran bantuan dari pengaturan situs. Tampilkan kanal yang datanya tersedia. |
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

Admin mengelola akun di tab Account Settings. Pelanggan membuka `/my-profile`.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Akun admin | `/admin/settings` | [Account Settings](../../resources/js/pages/admin/settings/index.tsx) | Profil, verifikasi email, kata sandi, 2FA dan hapus akun. |
| Tampilan | `/settings/appearance` | [`settings/appearance`](../../resources/js/pages/settings/appearance.tsx) | `auth` dan `verified`. Pilihan terang, gelap, dan sistem tampil. Hook hanya menyimpan dan menerapkan terang. |

## Panel admin Kenkay

### Analytics

[Analytics](../../resources/js/pages/admin/analytics/index.tsx) di `/admin/analytics` menampilkan Overview, Sales, Products, Variants, Customers, Geography, Inventory, Marketing dan Operations. Setiap permintaan hanya menghitung tab aktif. URL menyimpan tab, periode WIB (awal 30 hari), interval dan filter. Ekspor CSV menyertakan data semua panel tab aktif sebelum pencarian dan paginasi tabel lokal. Ikon perluas menampilkan rincian. Klik kategori, produk, wilayah atau sel kapasitas × warna untuk memfilter.

- Demo memuat pesanan dengan `source_channel=demo`. Live menjadi pilihan awal jika ada pesanan asli atau daftar kosong. All menggabungkan keduanya. Stok fisik, keranjang dan wishlist menunjukkan kondisi saat ini lintas sumber.
- Pembayaran memakai `paid_at` dan status paid. Operations mengelompokkan pesanan berdasarkan `created_at`. Total pembayaran memakai seluruh nilai pesanan yang cocok. Penjualan dan unit produk hanya memakai item terpilih. Potongan pesanan dialokasikan sesuai proporsi subtotal. Kategori lama memakai katalog saat ini. Nama produk dan kategori yang sama dikelompokkan bersama.
- Compare memakai jumlah hari yang sama tepat sebelum periode aktif. All time menonaktifkan pembanding. Garis putus-putus mengikuti posisi hari dalam periode pembanding. Grafik penjualan harian memakai nol untuk hari kosong.
- Repeat menghitung dua pembayaran atau lebih dalam periode. Pelanggan baru ditentukan dari pembayaran pertama pada sumber yang sama. RFM memakai pembelian di rentang terpilih, ambang 45 dan 90 hari, tiga pembelian serta median belanja. Retensi menampilkan hingga 12 bulan sejak pembelian awal.
- Peta memakai titik pusat kota yang dikenal, tanpa koordinat penerima. Tabel mencakup kota yang tidak terpetakan. Estimasi stok memakai rata-rata unit harian × 30 dibulatkan ke atas, dikurangi stok tersedia untuk restock. Estimasi belum mengoreksi kehabisan stok atau waktu pengadaan.
- Record costs menyimpan modal per SKU untuk checkout berikutnya atau mengganti biaya iklan harian per `utm_campaign`. Laba kotor memerlukan modal seluruh item. ROI iklan memakai laba kotor dikurangi biaya iklan lalu dibagi biaya. CAC memakai pembeli pertama. Atribusi memakai kampanye terakhir dalam sesi. Biaya kampanye harian tetap utuh saat penjualan difilter.
- Marketing menampilkan aktivitas situs dengan sumber Live atau All. Sesi pembelian dan pencarian baru tersedia sejak pelacakan aktif. Keranjang tanpa pembayaran setelah 24 jam tidak aktif dalam periode adalah estimasi. Flash Sale menampilkan tanggal keanggotaan yang tercatat dan menandai transaksi yang punya snapshot.


[Vouchers](../../resources/js/pages/admin/vouchers/index.tsx) di `/admin/vouchers` menerima `vouchers`, `filters` dan `stats`. Filter `search`, `availability` dan `discount_type` berlaku pada tabel. Total penggunaan mencakup reservasi, jumlah pesanan lunas tampil terpisah. Modal membuat lewat POST, mengubah lewat PUT dan menghapus secara lunak lewat DELETE. Kode disimpan dalam huruf kapital dan tetap unik setelah penghapusan.

[Settings](../../resources/js/pages/admin/settings/index.tsx) menerima `activeSection`, `account`, `sections` dan `values` dari [SettingController](../../app/Http/Controllers/Admin/SettingController.php).

- `/admin/settings` menyimpan profil, foto dan kata sandi pengguna sesi lewat `POST /admin/settings/account`.
- Tab `/admin/settings/store`, `/admin/settings/payment` dan `/admin/settings/shipping` mengirim bidang aktif lewat `PUT /admin/settings`. Tab toko mencakup kontak dan alamat. Pembayaran memakai menit dan biaya tetap dalam rupiah.
- `GET /admin/settings/areas?postal_code=60111` mencari provinsi, kota dan kecamatan dengan kode pos yang sama persis. Periksa koordinat di peta sebelum menyimpan asal pengiriman.

[Flash Sale](../../resources/js/pages/admin/flash-sales/index.tsx) di `/admin/flash-sales` menerima `flashSales`, `pagination`, `filters` dan `products`. Admin aktif dapat memilih beberapa produk saat menambah dan satu pengganti saat mengedit. Foto memakai gambar utama atau gambar pertama yang tersedia. Tabel menampilkan semua entri tanpa kolom atau filter status. Kelayakan beranda mengikuti aturan pada [BR-107](../product/BUSINESS-RULES.md). Mengeluarkan produk dari daftar mempertahankan produk di katalog.

[Email Notifications](../../resources/js/pages/admin/email-notifications/index.tsx) di `/admin/email-notifications` menerima `recipients` dan `filters` dari [EmailNotificationController](../../app/Http/Controllers/Admin/EmailNotificationController.php). Admin aktif dapat menambah, mengubah dan menghapus penerima. URL edit membuka modal di halaman yang sama. Hanya alamat yang masih aktif dan cocok saat job diproses yang menerima email pesanan dibayar.

Halaman [Product Variants](../../resources/js/pages/admin/product-variants/index.tsx) pada `/admin/product-variants` menerima `variants`, `stats` dan `filters` dari [ProductVariantService](../../app/Services/Admin/ProductVariantService.php). Pencarian, filter stok dan status, pengurutan dan paginasi dilakukan di server. [Aturan tampilan varian](admin/DESIGN.md#daftar-varian).

[Daftar halaman dan interaksi](admin/DESIGN.md) berlaku untuk admin aktif yang sudah masuk. GET /admin mengarah ke [dasbor berbasis database](admin/DESIGN.md#dashboard). Daftar, tambah, edit, detail dan aksi produk memakai [ProductController](../../app/Http/Controllers/Admin/ProductController.php) dengan model binding dan database. Daftar kategori memakai [CategoryController](../../app/Http/Controllers/Admin/CategoryController.php) dan menautkan produk berdasarkan `category_id`. Modal tambah dan edit menyimpan nama, slug unik, deskripsi, posisi, status dan gambar opsional (JPG, PNG atau WebP hingga 2 MB) lewat `POST /admin/categories` dan `PUT /admin/categories/{category}`. Daftar dan detail pesanan membaca database melalui [OrderController](../../app/Http/Controllers/Admin/OrderController.php). Daftar dan detail pelanggan, penambahan, perubahan profil dan pengaturan status memakai [CustomerController](../../app/Http/Controllers/Admin/CustomerController.php). Rute bisnis lama di [arsip](../../routes/admin-old.php) tidak didaftarkan. Email pesanan dibayar tidak menawarkan tautan ke panel pesanan.

<details>
<summary>Kontrak historis panel lama, dinonaktifkan selama demo</summary>

### Katalog dan stok

Layout `AppLayout` memakai header dan sidebar bertema Tumbler. Rute di bagian admin memakai grup `auth`, `admin`, dan `admin.activity`. Panel/tabel katalog berbagi badge produk, thumbnail, paginasi, dan keadaan kosong.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Dasbor | `/admin/dashboard` | [`admin/dashboard`](../../resources/js/pages/admin-old/dashboard.tsx) · `filters`, `summary`, `salesChart`, `attentionOrders`, `recentOrders`, `lowStockVariants`, `paymentSummary`, `shippingSummary` | Filter rentang waktu. Ringkasan, grafik penjualan, pesanan yang perlu perhatian, stok rendah, dan ringkasan pembayaran/pengiriman. |
| Produk | `/admin/products` | [`admin/products/index`](../../resources/js/pages/admin-old/products/index.tsx) · `products`, `filters`, `options`, `stats` | Pencarian, filter katalog/status, dan paginasi. Ringkasan produk, status, harga, serta jumlah varian dan stok. Parameter filter `search`, `sort`, `direction`, `category_id`, `status`, `availability`, `is_featured`, `is_new_arrival`, `is_best_seller`. |
| Form produk | `/admin/products/create`, `/admin/products/{product}/edit` | [`admin/products/form`](../../resources/js/pages/admin-old/products/form.tsx) · `mode`, `product`, `options` | Mode buat/ubah. Identitas dan slug, harga, kategori, editor deskripsi, media, varian, dimensi, serta perkiraan pengiriman. Tampilkan error sesuai bidang dan varian. |
| Detail produk admin | `/admin/products/{product}` | [`admin/products/show`](../../resources/js/pages/admin-old/products/show.tsx) · `product` | Tampilkan produk, harga/status, gambar, dan varian. Tautkan tindakan edit dan pengelolaan katalog. |
| Daftar varian | `/admin/product-variants`, `/admin/products/{product}/variants` | [`admin/product-variants/index`](../../resources/js/pages/admin-old/product-variants/index.tsx) · `variants`, `product`, `filters`, `stats` | Pencarian dan filter SKU/status. Cakupan global atau per produk berbagi view. Tampilkan stok tersedia dan jalan ke penyesuaian stok. Parameter filter `search`, `status`. |
| Form varian | `/admin/product-variants/create`, `/admin/product-variants/{productVariant}/edit` | [`admin/product-variants/form`](../../resources/js/pages/admin-old/product-variants/form.tsx) · `mode`, `variant`, `products`, `selectedProductId` | Produk, SKU, warna, kapasitas `size`, harga, stok, berat, dimensi, dan gambar. Estimasi ongkir memakai dimensi SKU. |
| Kategori | `/admin/categories` | [`admin/categories/index`](../../resources/js/pages/admin-old/categories/index.tsx) · `categories`, `filters`, `stats` | Cari/filter kategori dan tampilkan ringkasan, jumlah produk, dan status aktif. Parameter filter `search`, `status`. |
| Form kategori | `/admin/categories/create`, `/admin/categories/{category}/edit` | [`admin/categories/form`](../../resources/js/pages/admin-old/categories/form.tsx) · `mode`, `category` | Nama, slug, gambar, pengurutan, dan status aktif. |
| Stok | `/admin/stock` | [`admin/stock/index`](../../resources/js/pages/admin-old/stock/index.tsx) · `variants`, `filters`, `stats` | Daftar varian dan ringkasan. Cari SKU/produk, filter stok, dan lihat stok, cadangan, serta stok tersedia. Parameter filter `search`, `availability`. |
| Log stok | `/admin/stock/logs` | [`admin/stock/logs`](../../resources/js/pages/admin-old/stock/logs.tsx) · `logs`, `filters` | Riwayat pergerakan stok dengan pencarian dan filter. Tampilkan varian, jumlah perubahan, dan referensi. Parameter filter `search`, `type`. |
| Penyesuaian stok | `/admin/product-variants/{productVariant}/stock-adjustment` | [`admin/stock/adjustment`](../../resources/js/pages/admin-old/stock/adjustment.tsx) · `variant` | Varian terpilih, penyesuaian kuantitas, alasan, serta umpan balik validasi. |

## Admin · penjualan, pengiriman, dan pelanggan

Status pada panel berasal dari layanan backend. Aksi yang tampil mengikuti keadaan dan kemampuan yang dikirim pada props.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Pesanan | `/admin/orders` | [`admin/orders/index`](../../resources/js/pages/admin-old/orders/index.tsx) · `orders`, `filters`, `options`, `stats` | Pencarian dan filter status/periode. Ringkasan serta tabel pembeli, total, pembayaran, pesanan, dan pengiriman. Parameter filter `search`, `sort`, `direction`, `payment_status`, `order_status`, `shipping_status`, `date_from`, `date_to`. |
| Detail pesanan admin | `/admin/orders/{order}` | [`admin/orders/show`](../../resources/js/pages/admin-old/orders/show.tsx) · `order` | Item, alamat, status, timeline, catatan, dan kemampuan yang diizinkan. Form status, catatan, dan pembuatan pengiriman mengikuti keadaan pesanan. |
| Pembayaran | `/admin/payments` | [`admin/payments/index`](../../resources/js/pages/admin-old/payments/index.tsx) · `payments`, `filters`, `statuses`, `stats` | Cari dan filter pembayaran/status, lihat statistik, metode, referensi, dan total. Parameter filter `search`, `transaction_status`, `payment_method`, `date_from`, `date_to`, `amount_min`, `amount_max`. |
| Detail pembayaran | `/admin/payments/{payment}` | [`admin/payments/show`](../../resources/js/pages/admin-old/payments/show.tsx) · `payment` | Transaksi, status, log terkait, dan sinkronisasi status provider. |
| Log pembayaran | `/admin/payment-logs` | [`admin/payment-logs/index`](../../resources/js/pages/admin-old/payment-logs/index.tsx) · `logs`, `filters` | Cari/filter event pembayaran dan tampilkan status pemrosesan serta referensi. Parameter filter `search`, `provider`, `transaction_status`, `date_from`, `date_to`. |
| Detail log pembayaran | `/admin/payment-logs/{paymentLog}` | [`admin/payment-logs/show`](../../resources/js/pages/admin-old/payment-logs/show.tsx) · `log` | Event, status, dan payload yang disediakan backend. |
| Pengiriman | `/admin/shipments` | [`admin/shipments/index`](../../resources/js/pages/admin-old/shipments/index.tsx) · `shipments`, `filters`, `shippingStatuses`, `stats` | Cari/filter pengiriman, tampilkan statistik, kurir, resi, dan status. Parameter filter `search`, `courier_company`, `courier_type`, `shipping_status`, `date_from`, `date_to`. |
| Detail pengiriman | `/admin/shipments/{shipment}` | [`admin/shipments/show`](../../resources/js/pages/admin-old/shipments/show.tsx) · `shipment`, `shippingStatuses` | Informasi pengiriman, tracking, dan aksi ubah status atau refresh tracking. |
| Log webhook Biteship | `/admin/biteship-webhook-logs` | [`admin/biteship-webhook-logs/index`](../../resources/js/pages/admin-old/biteship-webhook-logs/index.tsx) · `logs`, `filters` | Tampilkan event, pemrosesan, dan referensi pengiriman. Parameter filter `event_type`, `waybill_id`, `date_from`, `date_to`. |
| Detail log webhook | `/admin/biteship-webhook-logs/{biteshipWebhookLog}` | [`admin/biteship-webhook-logs/show`](../../resources/js/pages/admin-old/biteship-webhook-logs/show.tsx) · `log` | Event, referensi, status pemrosesan, dan payload. |
| Pelanggan | `/admin/customers` | [`admin/customers/index`](../../resources/js/pages/admin-old/customers/index.tsx) · `customers`, `filters` | Cari/filter pelanggan. Tampilkan daftar, status akun, dan tautan detail. Parameter filter `search`, `is_active`, `date_from`, `date_to`, `spent_min`, `spent_max`. |
| Detail pelanggan | `/admin/customers/{customer}` | [`admin/customers/show`](../../resources/js/pages/admin-old/customers/show.tsx) · `customer` | Profil, ringkasan aktivitas/pesanan, dan tindakan status akun. |
| Alamat pelanggan | `/admin/customer-addresses` | [`admin/customer-addresses/index`](../../resources/js/pages/admin-old/customer-addresses/index.tsx) · `addresses`, `filters` | Daftar dengan pencarian dan filter. Tampilkan pelanggan, alamat, dan penanda utama. Parameter filter `search`, `province`, `city`, `is_default`. |
| Detail alamat | `/admin/customer-addresses/{customerAddress}` | [`admin/customer-addresses/show`](../../resources/js/pages/admin-old/customer-addresses/show.tsx) · `address` | Alamat, kontak, dan informasi pemilik. Tautan ke form edit. |
| Form alamat admin | `/admin/customer-addresses/{customerAddress}/edit` | [`admin/customer-addresses/form`](../../resources/js/pages/admin-old/customer-addresses/form.tsx) · `address` | Edit informasi alamat terpilih, status utama dan data lain sesuai validasi. |

## Admin · pemasaran, konten, dan sistem

Daftar mengikuti query filter masing-masing. Form menggunakan field errors dan indikator proses. Cek tombol dan konfirmasi pada komponen layar terkait.

| Layar | Rute GET | Komponen dan props khusus | Kontrol dan keadaan |
| --- | --- | --- | --- |
| Voucher | `/admin/vouchers` | [`admin/vouchers/index`](../../resources/js/pages/admin-old/vouchers/index.tsx) · `vouchers`, `filters` | Cari/filter kode dan status. Tampilkan diskon, penggunaan, dan aksi pengelolaan. Parameter filter `search`, `discount_type`, `is_active`. |
| Flash Sale | `/admin/flash-sales` | [`admin/flash-sales/index`](../../resources/js/pages/admin-old/flash-sales/index.tsx) · `flashSales`, `products` | Cari nama atau SKU, tambahkan beberapa produk, ganti satu entri atau konfirmasi penghapusan. Entri arsip dan produk yang dihapus secara lunak masih dapat diganti atau dikeluarkan. |
| Form voucher | `/admin/vouchers/create`, `/admin/vouchers/{voucher}/edit` | [`admin/vouchers/form`](../../resources/js/pages/admin-old/vouchers/form.tsx) · `mode`, `voucher` | Kode, jenis/nilai diskon, batas pesanan/pemakaian, dan status aktif untuk seluruh produk. |
| Notifikasi pembeli | `/admin/notifications` | [`admin/notifications/index`](../../resources/js/pages/admin-old/notifications/index.tsx) · `notifications`, `filters`, `types` | Filter pencarian, tipe dan status baca. Lihat daftar notifikasi serta penerima. Parameter filter `search`, `type`, `read`. |
| Kirim notifikasi | `/admin/notifications/create` | [`admin/notifications/form`](../../resources/js/pages/admin-old/notifications/form.tsx) · `customers`, `types` | Pilih penerima dan tipe, lalu isi judul dan pesan sesuai validasi. |
| Insight wishlist | `/admin/wishlists` | [`admin/wishlists/index`](../../resources/js/pages/admin-old/wishlists/index.tsx) · `products`, `filters`, `categories`, `recent` | Cari/filter produk favorit, tampilkan agregat penyimpanan serta aktivitas terbaru. Parameter filter `search`, `category_id`. |
| Banner | `/admin/banners` | [`admin/banners/index`](../../resources/js/pages/admin-old/banners/index.tsx) · `banners`, `filters`, `placements` | Cari/filter penempatan dan status. Tampilkan urutan serta tautan edit. Parameter filter `search`, `placement`, `is_active`. |
| Form banner | `/admin/banners/create`, `/admin/banners/{banner}/edit` | [`admin/banners/form`](../../resources/js/pages/admin-old/banners/form.tsx) · `mode`, `banner`, `placements` | Judul, penempatan, CTA, gambar desktop/seluler, urutan, dan status. Penempatan tersedia untuk `homepage`, `promo`, dan `cta`. |
| Halaman konten | `/admin/pages` | [`admin/pages/index`](../../resources/js/pages/admin-old/pages/index.tsx) · `pages`, `filters`, `types` | Cari/filter tipe dan status. Daftar judul, slug, tipe, dan perubahan. Parameter filter `search`, `type`, `is_active`. |
| Form halaman konten | `/admin/pages/create`, `/admin/pages/{page}/edit` | [`admin/pages/form`](../../resources/js/pages/admin-old/pages/form.tsx) · `mode`, `page`, `types` | Judul, slug, tipe, isi, metadata, dan status publikasi. |
| Pengaturan toko | `/admin/settings`, `/admin/settings/contact`, `/admin/settings/payment`, `/admin/settings/shipping`, `/admin/settings/store` | [`admin/settings/index`](../../resources/js/pages/admin-old/settings/index.tsx) · `activeSection`, `sections`, `values` | Seksi toko termasuk jam operasional, pembayaran, dan pengiriman termasuk catatan penjemputan. Kontak ada di seksi toko, termasuk lewat URL `/admin/settings/contact`. Form menyimpan nilai seksi aktif. |
| Pengguna admin | `/admin/admin-users` | [`admin/admin-users/index`](../../resources/js/pages/admin-old/admin-users/index.tsx) · `admins`, `filters` | Cari admin, tampilkan status dan tautan buat/ubah. Parameter filter `search`. |
| Form pengguna admin | `/admin/admin-users/create`, `/admin/admin-users/{adminUser}/edit` | [`admin/admin-users/form`](../../resources/js/pages/admin-old/admin-users/form.tsx) · `mode`, `adminUser` | Nama, email, kata sandi sesuai mode, dan status akun. |
| Laporan | `/admin/reports/{type}` | [`admin/reports/index`](../../resources/js/pages/admin-old/reports/index.tsx) · `type`, `tabs`, `filters`, `options`, `report` | Tab `sales`, `products`, `customers`, `shipments`, `vouchers`. Filter `date_from` dan `date_to`, serta status pembayaran/pesanan atau kategori sesuai tipe. Ekspor hasil sebagai CSV. |
| Audit | `/admin/audit-logs` | [`admin/audit-logs/index`](../../resources/js/pages/admin-old/audit-logs/index.tsx) · `filters`, `logs` | Daftar dan filter jejak tindakan admin, pelaku, aksi, dan waktu. Parameter filter `module`, `action`, `date_from`, `date_to`. |

</details>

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
| Profil dan keamanan | `POST` dan `DELETE /admin/settings/account`, `PUT /settings/password` | Gunakan validasi profil, kata sandi saat dibutuhkan, dan rate limit server untuk update kata sandi. |

[Request pembeli](../../app/Http/Requests/Customer) · [Request admin](../../app/Http/Requests/Admin) · [Layanan katalog publik](../../app/Services/Customer/ProductBrowsingService.php) · [Layanan checkout](../../app/Services/Customer/CheckoutService.php) · [Layanan admin](../../app/Services/Admin) · [Aturan frontend](../engineering/FRONTEND-RULES.md)

## Pengalihan dan batas inventaris

- `GET /dashboard` mengalihkan admin ke `/admin/dashboard` dan pengguna lain ke `/my-profile`. Rute ini memerlukan autentikasi serta verifikasi.
- `/settings` mengalihkan admin ke `/admin/settings` dan pelanggan ke `/my-profile`.
- `GET /auth/google` memulai OAuth. Callback berada di `GET /auth/google/callback`. Keduanya berada di grup tamu.
- `GET /payments/doku/finish` mengalihkan pembeli terverifikasi ke `/my-order`. Status transaksi berasal dari alur pembayaran backend.
- Resolver mengecualikan seluruh arsip `admin-old`.
- Rute webhook, JSON, berkas, dan health check dikecualikan dari jumlah layar. Webhook DOKU dan Biteship tercatat pada [rute API](../../routes/api.php).

[Rute web](../../routes/web.php) · [Rute pengaturan](../../routes/settings.php) · [Penerima email](../../app/Http/Controllers/Admin/EmailNotificationController.php#L29) · [Pengalihan DOKU](../../app/Http/Controllers/Customer/DokuFinishController.php) · [Controller admin lama](../../app/Http/Controllers/Admin/AdminPageController.php#L147)

## Target adaptasi dan verifikasi

Pilih warna lalu kapasitas dalam mL pada satu halaman model. SKU, foto cadangan, harga, stok, dan jumlah harus mengikuti kombinasi terpilih. Bedakan kombinasi yang tidak ditawarkan dan SKU aktif yang habis. Pemilih kapasitas dan form admin memakai `size`. Harga kartu katalog dan wishlist mengikuti SKU aktif termurah yang memenuhi filter katalog bila ada. Simpan pilihan SKU yang sama saat menambah ke keranjang dan mencatat pesanan sesuai [desain](../../design.md#rancangan-pilihan-varian) dan [kriteria penerimaan](../../prd.md#kriteria-penerimaan).

Inventaris dicocokkan dengan `route:list --json` pada proses uji terisolasi, pemanggilan render PHP, modul TSX, dan manifest Vite. Pemeriksaan browser dan transaksi memerlukan fixture terisolasi, build sesuai sumber, serta provider yang dipalsukan. Gunakan tes Inertia yang mencakup katalog, checkout, dan rincian pesanan serta ukuran layar dalam rancangan. [Tes katalog](../../tests/Feature/Customer/ProductListSearchTest.php) · [Tes detail](../../tests/Feature/Customer/ProductDetailCartStateTest.php) · [Tes checkout](../../tests/Feature/Customer/CheckoutVoucherShippingTest.php) · [Matriks desain](../../design.md#acuan-visual-dan-verifikasi)
