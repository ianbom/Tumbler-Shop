# Alur sistem Tumbler

Diagram berlaku untuk sumber `c36e930`. [Arsitektur](../architecture.md) menjelaskan batas modul, [aturan bisnis](../product/BUSINESS-RULES.md) menjelaskan prasyarat dan arti status, dan [autentikasi](../security/AUTHENTICATION.md) merinci login, 2FA, verifikasi, dan sesi. Pilihan SKU kapasitas × warna tetap target [PRD](../../prd.md).

## Masuk dari browser

```mermaid
flowchart LR
    Start[Pengunjung membuka URL] --> Route[Route Laravel]
    Route --> Gate{Middleware dan akses}
    Gate -->|Publik atau diizinkan| Handler[Controller atau action]
    Gate -->|Sesi atau verifikasi diperlukan| Identity[Alur autentikasi atau verifikasi]
    Gate -->|Role ditolak| Denied[Penolakan akses]
    Handler --> Service[Service membaca atau mengubah data]
    Service --> Reply{Jenis respons}
    Reply -->|Halaman| Inertia[Props Inertia dan halaman React]
    Reply -->|Aksi| Response[Redirect, JSON, atau unduhan]
```

Kategori akses bergantung pada middleware aktual. URL berawalan `/admin/settings` juga dapat menunjuk halaman akun sendiri. Verifikasi kepemilikan resource terjadi di layanan atau handler. [Boot](../../bootstrap/app.php) · [Rute web](../../routes/web.php) · [Rute pengaturan](../../routes/settings.php) · [Matriks akses](../security/AUTHORIZATION.md)

## Katalog ke checkout

```mermaid
sequenceDiagram
    participant P as Pembeli
    participant W as Laravel web
    participant DB as Database
    participant B as Biteship
    participant D as DOKU
    P->>W: GET /list atau GET /detail
    W->>DB: Cari produk terbit dan varian
    W-->>P: Halaman Inertia
    P->>W: Tambah SKU ke keranjang
    W->>DB: Verifikasi kepemilikan dan stok jual, simpan item
    P->>W: Pilih alamat, minta ongkir, dan pilih tarif
    W->>B: Minta tarif untuk SKU, jumlah, dan tujuan
    W-->>P: Pilihan tarif atau error pengiriman
    P->>W: Checkout dengan idempotency key
    alt Pesanan sudah tercatat
        W-->>P: Pembayaran yang masih dapat dilanjutkan atau status yang perlu diperiksa
    else Pesanan baru
        W->>B: Periksa ulang tarif terpilih
        W->>DB: Transaksi dengan lock, snapshot, reservasi stok dan voucher
        W->>D: Buat checkout QRIS setelah transaksi lokal
        alt Tautan pembayaran tersimpan
            W->>DB: Simpan tautan dan bersihkan keranjang
            W-->>P: Respons JSON dengan URL bila pembayaran dapat dilanjutkan
        else Checkout diterima namun tautan gagal disimpan atau divalidasi
            W-->>P: Pesanan menunggu rekonsiliasi
        else Jalur gagal yang menutup pesanan lokal
            W->>DB: Catat kegagalan dan lepas reservasi jika masih pending
            W-->>P: Error, dengan opsi retry jika memenuhi syarat
        end
    end
```

Validasi harga, ongkir, saldo stok, atau voucher dapat berhenti sebelum transaksi. Panggilan provider dipisah dari pembuatan pesanan lokal. Kesimpulan status saat kegagalan ditentukan oleh cabang layanan, termasuk jika notifikasi sudah datang. [Checkout](../../app/Services/Customer/CheckoutService.php) · [Controller](../../app/Http/Controllers/Customer/CheckoutController.php) · [Tes tarif dan checkout](../../tests/Feature/Customer/BiteshipShippingRateTest.php)

## Bukti DOKU, stok, dan pencatatan pembayaran

```mermaid
flowchart TD
    Callback[Webhook DOKU] --> Guard[Validasi identitas dan fakta pembayaran]
    Lookup[Lookup oleh admin, detail yang memenuhi syarat, atau scheduler] --> Guard
    Guard -->|Bukti valid| Status{Status yang dapat diterapkan}
    Guard -->|Ditolak atau konflik| Audit[Catat atau tangani hasil sesuai jalur]
    Status -->|SUCCESS| Paid[Catat pembayaran diterima]
    Paid --> Stock{Finalisasi reservasi berhasil}
    Stock -->|Ya| Final[Kurangi stock dan reserved_stock serta catat log]
    Stock -->|Tidak| Block[Catat gagal finalisasi, tahan pemenuhan]
    Status -->|EXPIRED terkonfirmasi| Release[Lepas reservasi stok dan voucher]
    Status -->|Pending atau belum final| Pending[Pertahankan status untuk rekonsiliasi]
    Status -->|Sudah tercatat atau tidak berlaku| Ignore[Jaga status yang sudah sah]
    Browser[GET payments/doku/finish] --> Orders[Alihkan ke daftar pesanan]
```

Tenggat lokal memicu lookup. Sukses yang datang sesudah reservasi dilepas tetap dapat dicatat, tanpa memaksakan pemenuhan. Jalur sukses juga menulis notifikasi pembeli dan mengantrekan email penerima aktif setelah commit. [Status DOKU](../../app/Actions/Payments/ApplyDokuPaymentStatusAction.php) · [Sinkronisasi](../../app/Actions/Payments/SyncDokuPaymentAction.php) · [Webhook](../../app/Services/Customer/DokuWebhookService.php) · [Redirect](../../app/Http/Controllers/Customer/DokuFinishController.php) · [Tes rekonsiliasi](../../tests/Feature/Customer/DokuReconciliationTest.php)

## Pengiriman dan keadaan pesanan

```mermaid
flowchart TD
    Prep[Admin memeriksa pesanan] --> Eligible{Lunas, stok final bila perlu, status layak}
    Eligible -->|Ya| Book[Buat booking Biteship dari snapshot]
    Eligible -->|Tidak| Stop[Tahan booking dan periksa status]
    Book -->|Respons diterima| Track[Simpan identitas dan tracking]
    Book -->|Hasil tidak pasti| Review[Tahan pemesanan ulang untuk pemeriksaan]
    Event[Webhook Biteship] --> Receipt[Simpan bukti masuk yang sah]
    Receipt --> Match{Shipment ditemukan}
    Match -->|Tidak| Retry[Tunda hingga cocok, replay setelah booking atau scheduler]
    Match -->|Ya| Guard[Periksa duplikasi, waktu, dan transisi]
    Retry --> Match
    Track --> Guard
    Guard -->|Diterapkan| Update[Sinkronkan shipment dan order]
```

```mermaid
stateDiagram-v2
    [*] --> pending_payment
    pending_payment --> paid: SUCCESS yang bisa diterapkan
    pending_payment --> payment_expired: EXPIRED terkonfirmasi
    pending_payment --> payment_failed: jalur gagal pembuatan checkout
    paid --> processing: tindakan admin
    processing --> ready_to_ship: tindakan admin
    ready_to_ship --> ready_to_ship: shipment confirmed atau allocated
    ready_to_ship --> shipped: shipment picked atau in_transit
    ready_to_ship --> delivered: delivered langsung bila diterima aturan shipment
    shipped --> delivered: pembaruan tracking
    delivered --> completed: admin dan status shipment konsisten
```

Diagram status di atas merangkum jalur utama. `shipment_created` tersedia di enum order. Booking pada baseline memakai `synchronizeOrder` yang mempertahankan `ready_to_ship` untuk shipment `confirmed` atau `allocated` pada jalur normal. Kendala dapat dipetakan menjadi `shipment_problem`, `shipment_failed`, `lost`, atau `returned`. Admin hanya dapat menandai `shipment_failed` secara manual ketika kendala terminal memenuhi aturan dan alasan diisi. Pesanan yang sudah dibayar bersifat final sesuai `BR-308`. [Aturan bisnis](../product/BUSINESS-RULES.md#pembayaran-pengiriman-dan-pesanan) · [Order admin](../../app/Services/Admin/OrderManagementService.php) · [Shipment](../../app/Services/Admin/ShipmentManagementService.php) · [Webhook Biteship](../../app/Http/Controllers/Customer/BiteshipWebhookController.php) · [Scheduler](../../routes/console.php)

## Bukti dan batas

Sumber tes mencakup checkout dengan tarif berubah, retry DOKU, webhook replay Biteship, validasi alamat, dan pemenuhan admin. Diagram merekam interaksi yang terbaca dari sumber, tanpa mengasumsikan transaksi produksi atau respon provider nyata. [Tes pelanggan](../../tests/Feature/Customer) · [Tes pemenuhan](../../tests/Feature/Admin/OrderFulfillmentWorkflowTest.php)
