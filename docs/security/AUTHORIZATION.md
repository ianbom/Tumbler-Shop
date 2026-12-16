# Otorisasi

Middleware memeriksa akses ke grup rute. Controller, Form Request, atau layanan memeriksa operasi dan kepemilikan objek. `customer` adalah peran default. Panel utama memakai peran `admin` serta `is_active = true`. Grup pelanggan memakai sesi dan verifikasi email, sehingga admin terverifikasi juga memenuhi syarat masuk grup itu. [Skema pengguna](../../database/migrations/0001_01_01_000000_create_users_table.php#L14) · [Rute web](../../routes/web.php#L78) · [Middleware admin](../../app/Http/Middleware/EnsureUserIsAdmin.php#L11)

Hanya admin aktif dapat membaca laporan Analytics dan ekspor CSV serta mengubah biaya melalui `POST /admin/analytics/costs`. Snapshot modal dan kunci kunjungan disembunyikan dari serialisasi model pelanggan. Pelacakan memakai kunci acak dalam sesi, melewati admin dan prefetch serta menghormati header DNT atau Sec-GPC. Istilah pencarian dibatasi hingga 80 karakter dan disaring dari pola kontak umum. Peta hanya menerima agregat wilayah.

Admin aktif dapat membuat akun pelanggan, membaca detail, mengubah profil dan menetapkan status aktif melalui [CustomerController](../../app/Http/Controllers/Admin/CustomerController.php). Target harus berperan `customer`. Akun baru memakai kata sandi acak dan pemilik mengatur kata sandi melalui alur lupa kata sandi. Perubahan email menghapus verifikasi. Admin tidak dapat mengubah email akun yang terhubung ke Google. Penonaktifan memblokir login baru. [Batas sesi aktif](AUTHENTICATION.md)

## Matriks akses

| Area | Tamu | Pelanggan | Admin | Pemeriksaan server |
| --- | --- | --- | --- | --- |
| Beranda, katalog, konten, dan halaman kebijakan | Diizinkan | Diizinkan | Diizinkan | Rute publik. Layanan katalog menentukan produk yang tampil. |
| Login Google | Diizinkan | Middleware `guest` mengalihkan pengguna bersesi | Sama | Callback memeriksa status aktif akun sebelum membuat sesi. |
| Profil pelanggan, keranjang, checkout, pesanan, wishlist, notifikasi, dan alamat | Masuk dahulu | Email wajib terverifikasi, data terkait dibatasi ke pemilik | Syarat yang sama untuk jalur pelanggan | `auth` dan `verified`, dengan pemeriksaan kepemilikan di layanan untuk objek yang dipilih. |
| Panel utama, data operasional, dan perubahan admin | Masuk dahulu | Ditolak | Perlu admin aktif | `auth`, `admin`, dan `admin.activity`. Middleware grup ini hanya mensyaratkan sesi, peran, dan status aktif untuk akses. Form Request dan layanan menambah syarat sesuai tindakan. |
| Panel Settings, penyimpanan akun dan situs, pencarian wilayah | Masuk dahulu | Ditolak | Admin aktif | Perubahan akun dibatasi ke pengguna sesi. |
| `GET /admin/settings` dan `POST /admin/settings/account` | Masuk dahulu | 403 | Profil sendiri | Admin aktif. Kelola 2FA setelah verifikasi email dan konfirmasi kata sandi Fortify. |
| `DELETE /admin/settings/account` | Masuk dahulu | 403 | Akun sendiri | Email terverifikasi dan kata sandi saat ini. |
| `PUT /settings/password` | Masuk dahulu | Akun sendiri dengan email terverifikasi | Akun sendiri dengan email terverifikasi | Kata sandi saat ini wajib. Perubahan kata sandi dibatasi 6 permintaan per menit. |
| `GET /api/user` | Autentikasi Sanctum diperlukan | Pengguna terautentikasi sendiri | Pengguna terautentikasi sendiri | `auth:sanctum`, dengan batas dukungan klien yang dicatat di [autentikasi](AUTHENTICATION.md#sesi-cookie-dan-api). |
| Notifikasi DOKU dan webhook Biteship | Bukti dari provider | Bukti dari provider | Bukti dari provider | Verifikasi provider di server berlaku terlepas dari sesi atau peran. |

Panel `/admin/settings` memerlukan admin aktif. Penyimpanan akun dibatasi enam kali per menit dan pencarian wilayah 30 kali per menit. Perubahan email atau kata sandi memerlukan kata sandi saat ini. Perubahan kata sandi memerlukan email terverifikasi. Log aktivitas mengecualikan kata sandi lama, baru dan konfirmasi.


## Batas kepemilikan

| Objek dan tindakan | Pemeriksaan | Sumber |
| --- | --- | --- |
| Ubah jumlah atau hapus item keranjang | Item harus ada pada keranjang dengan `user_id` pengguna sesi. | [CartService.php](../../app/Services/Customer/CartService.php#L227) |
| Lihat detail atau ajukan pembatalan pesanan | `order.user_id` harus cocok. Pembatalan pelanggan saat ini mengembalikan pesan validasi karena pembatalan DOKU dinonaktifkan. | [OrderService.php](../../app/Services/Customer/OrderService.php#L73) · [Pembatalan pesanan](../../app/Services/Customer/OrderService.php#L97) |
| Ubah, hapus, atau pilih alamat checkout | Layanan mencari berdasarkan ID alamat dan `user_id`. | [AddressService.php](../../app/Services/Customer/AddressService.php#L108) · [CheckoutService.php](../../app/Services/Customer/CheckoutService.php#L730) |
| Hapus wishlist atau tandai notifikasi | Pencarian atau pemeriksaan objek memasukkan identitas pengguna sesi. | [WishlistService.php](../../app/Services/Customer/WishlistService.php#L58) · [WishlistService.php](../../app/Services/Customer/WishlistService.php#L113) · [NotificationService.php](../../app/Services/Notifications/NotificationService.php#L35) |
| Edit akun admin | Target wajib berperan `admin`. Layanan menolak penonaktifan akun admin sendiri dan penonaktifan yang membuat jumlah admin aktif menjadi nol. | [AdminUserManagementService.php](../../app/Services/Admin/AdminUserManagementService.php#L63) |

Aturan jumlah admin aktif di atas berada dalam layanan pengelolaan admin. Penghapusan profil memakai request dan controller terpisah. Penerapan aturan admin aktif terakhir pada penghapusan profil masih memerlukan keputusan pemilik. [AdminUserManagementService.php](../../app/Services/Admin/AdminUserManagementService.php#L72) · [ProfileController.php](../../app/Http/Controllers/Settings/ProfileController.php#L54)

Aksi admin tetap memeriksa keadaan bisnis. Pembuatan pengiriman memerlukan status pembayaran `paid`, stok siap, serta kondisi booking yang memenuhi syarat. Status order yang diperiksa adalah `ready_to_ship`, `shipment_failed`, dan `shipment_problem`. Perubahan status pengiriman mengikuti transisi layanan. [ShipmentManagementService.php](../../app/Services/Admin/ShipmentManagementService.php#L112) · [CreateShipmentRequest.php](../../app/Http/Requests/Admin/CreateShipmentRequest.php#L9) · [Aturan bisnis](../product/BUSINESS-RULES.md) · [Alur sistem](../architecture/SYSTEM-FLOW.md)

## Respons saat ditolak

| Kondisi | Navigasi browser | Permintaan JSON |
| --- | --- | --- |
| Sesi wajib dan pengguna belum masuk | Alihkan ke login | `401` |
| Email wajib terverifikasi | Alihkan ke pemberitahuan verifikasi | `403` |
| Peran atau status aktif gagal di grup admin | `403` | `403` |
| Objek pelanggan di luar cakupan pemilik | `404` pada layanan dalam matriks | `404` pada layanan dalam matriks |
| Input atau transisi gagal validasi | Kembali dengan pesan validasi bila action memakai respons web Laravel | `422` bila action memakai validasi Laravel dengan respons JSON |
| Batas laju route tercapai | `429` | `429` |

Webhook mengembalikan respons khusus masing-masing provider. Lihat [aturan keamanan](SECURITY-RULES.md#batas-kepercayaan-provider). Kasus Pest mencakup penolakan perubahan alamat pengguna lain, pembatasan pengelolaan penerima email, dan kewajiban admin aktif dalam booking pengiriman. [Middleware admin](../../app/Http/Middleware/EnsureUserIsAdmin.php#L11) · [ManageAddressTest.php](../../tests/Feature/Customer/ManageAddressTest.php#L73) · [EmailNotificationTest.php](../../tests/Feature/Admin/EmailNotificationTest.php#L48) · [OrderFulfillmentWorkflowTest.php](../../tests/Feature/Admin/OrderFulfillmentWorkflowTest.php#L571)
