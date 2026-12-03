# Aturan backend Tumbler

Laravel menangani halaman Inertia, aksi JSON, provider webhook, job, dan CLI. Baca [arsitektur](../architecture.md) untuk batas modul, [alur sistem](../architecture/SYSTEM-FLOW.md) untuk urutan runtime, serta [aturan bisnis](../product/BUSINESS-RULES.md) untuk izin dan kondisi domain.

## Tanggung jawab per lapisan

| Lokasi | Tanggung jawab dan contoh |
| --- | --- |
| `routes/` | Definisikan nama rute, middleware dan titik masuk. `routes/web.php` mengatur toko/admin, `routes/settings.php` menangani akun sendiri, `routes/api.php` memuat `/api/user` dan webhook, dan `routes/console.php` mengatur scheduler. [Rute](../../routes) |
| `app/Http/Controllers` | Terima konteks request, terapkan akses atau asumsi middleware yang jelas, delegasikan aturan bisnis, lalu kembalikan respons yang sesuai konsumen. [Checkout controller](../../app/Http/Controllers/Customer/CheckoutController.php) |
| `app/Http/Requests` | Validasi input, route binding dan `authorize()` bila modul memakainya. Ambil payload melalui `validated()` atau getter input bertipe sesuai kebutuhan. [Validasi checkout](../../app/Http/Requests/Customer/PlaceOrderRequest.php) · [Validasi admin](../../app/Http/Requests/Admin/ProductRequest.php) |
| `app/Services`, `app/Actions` | Gunakan service sesuai modul untuk orkestrasi dan query. Pertahankan action bersama untuk perubahan status dan stok. Controller dan service menerima dependensi melalui container. [Checkout](../../app/Services/Customer/CheckoutService.php) · [Status pembayaran](../../app/Actions/Payments/ApplyDokuPaymentStatusAction.php) |
| `app/Models`, `app/Enums` | Eloquent memetakan relasi dan cast, enum memberi nilai status yang digunakan alur. Gunakan constraint migrasi untuk jaminan data yang harus bertahan di luar Eloquent. [Model](../../app/Models) · [Enum](../../app/Enums) · [Skema](../database/ERD.md) |
| `app/Jobs`, `app/Console` | Jalankan alur latar sesuai entrypoint yang sudah ada. Untuk email terkait transaksi gunakan job yang ditunda sampai setelah commit. [Job email](../../app/Jobs/SendPaidOrderNotificationJob.php) · [Scheduler](../../routes/console.php) |

Gunakan model/query builder langsung pada service atau handler yang memang sederhana. Repo tidak menuntut repository interface atau DTO universal. Pada permukaan yang bersentuhan dengan UI, array props yang dibangun service adalah bagian kontrak. [Browse produk](../../app/Services/Customer/ProductBrowsingService.php) · [Format respons](../../app/Http/Controllers/Customer/ProductController.php)

### Contoh dari checkout

```php
public function placeOrder(PlaceOrderRequest $request, CheckoutService $checkout): JsonResponse
{
    return response()->json($checkout->placeOrder($this->user($request), $request->validated()));
}
```

Contoh tersebut memperlihatkan controller yang mempertahankan kontrak HTTP dan mendelegasikan transaksi. [Sumber](../../app/Http/Controllers/Customer/CheckoutController.php)

## Respons, akses, dan error

| Konsumen | Pola baseline |
| --- | --- |
| Browser membaca halaman | `Inertia::render()` dengan props terpilih. Pengarah alur, seperti keranjang kosong atau alamat belum tersedia, memakai redirect dan flash. |
| Form dan tindakan Inertia | Gunakan Form Request, respons atau redirect yang sudah dikonsumsi pemanggil, serta pesan error per field. |
| Aksi JSON dalam grup web | Checkout dan tarif menggunakan JSON sambil tetap memakai middleware web. Saat format JSON diminta, kesalahan validasi memakai 422. Alur checkout tertentu menambahkan `retry_allowed` pada error bisnis. |
| Sumber daya yang tidak dimiliki | Terapkan lookup dengan kepemilikan. Beberapa service mengembalikan 404 agar model di luar cakupan tidak diperlakukan sebagai resource yang bisa diakses. |
| Integrasi | Webhook memakai predikat provider dan jawaban sesuai handler. Bedakan permintaan tidak valid, bukti duplikat, dan pemrosesan yang ditunda. |

Jangan samakan URL berawalan `/admin` dengan kewenangan admin. Verifikasi middleware dan operasi target, termasuk route settings. Jangan memberi akses hanya karena tombol tersembunyi atau route model binding berhasil. [Checkout](../../app/Http/Controllers/Customer/CheckoutController.php) · [Otorisasi](../security/AUTHORIZATION.md) · [API](../../routes/api.php)

## Persistensi dan integrasi

- Jaga unit transaksi ketika membuat order, mengunci stok dan voucher, atau menerapkan pembayaran/pengiriman. Pertahankan urutan lock pada alur yang saling berinteraksi. Simpan snapshot untuk transaksi historis dan baca status aktual sebelum perubahan ulang. [Checkout](../../app/Services/Customer/CheckoutService.php) · [Rekonsiliasi](../../app/Actions/Payments/SyncDokuPaymentAction.php) · [Database](../database/DATABASE-RULES.md)
- Pertahankan kunci idempotensi dan penanda finalisasi. Gunakan klien provider dan mekanisme retry sesuai status. Hindari menerjemahkan timeout atau HTTP error menjadi bukti pembayaran gagal tanpa memeriksa cabang domain yang berlaku. [DOKU](../../app/Services/Integrations/DokuService.php) · [Biteship](../../app/Services/Integrations/BiteshipService.php)
- Terapkan transisi hanya setelah memeriksa bukti provider, keadaan saat ini, dan aturan duplikasi. Gunakan jalur webhook dan rekonsiliasi yang berbagi action ketika kontrak memang sama. Cache lock mengurangi overlap sinkronisasi, sedangkan transaksi dan constraint menjaga integritas perubahan. [Status DOKU](../../app/Actions/Payments/ApplyDokuPaymentStatusAction.php) · [Pengiriman](../../app/Services/Admin/ShipmentManagementService.php)
- Pakai `config()` di aplikasi dan `env()` melalui file konfigurasi. Gunakan konfigurasi lokal atau sandbox untuk pengujian yang membutuhkan provider. Tulis log dengan konteks minimal yang bisa ditindaklanjuti dan jaga kerahasiaan snapshot. [Service config](../../config/services.php) · [Logging](../../config/logging.php) · [Aturan keamanan](../security/SECURITY-RULES.md)
- Paginate daftar besar, eager-load relasi yang diperlukan, dan gunakan binding. Laporan memiliki cabang SQLite dan SQL bergaya MySQL. Teliti query lintas dialek sebelum memakai driver baru. [Paginasi](../../app/Services/Admin/ResolvesAdminPagination.php) · [Laporan](../../app/Services/Admin/ReportService.php)

## Tes backend

Contoh cakupan ada pada tes kepemilikan alamat, checkout yang menolak tarif atau stok berubah, webhook duplikat, rekonsiliasi status, dan kelayakan pemenuhan. Gunakan `RefreshDatabase` untuk isolasi lokal bila perlu, `Http::fake` untuk provider, dan assert efek pada status, stok, reservasi, serta log yang relevan. Kesesuaian driver produksi perlu diperiksa secara terpisah. [Tes alamat](../../tests/Feature/Customer/ManageAddressTest.php) · [Tes checkout](../../tests/Feature/Customer/BiteshipShippingRateTest.php) · [Tes webhook](../../tests/Feature/Customer/DokuWebhookTest.php) · [Tes pengiriman](../../tests/Feature/Admin/OrderFulfillmentWorkflowTest.php)
