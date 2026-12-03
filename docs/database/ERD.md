# ERD

Model relasional setelah migrasi pada basis data kosong. Ada 45 tabel termasuk ledger Laravel, dan 39 FK fisik. [Kamus data](DATA-DICTIONARY.md) memuat setiap atribut, default, dan indeks. [Aturan database](DATABASE-RULES.md) memuat kondisi driver dan batas penggunaan dump historis.

## Ikhtisar modul

```mermaid
flowchart LR
    AKUN[Akun dan audit]
    KAT[Katalog dan stok]
    BLJ[Keranjang, voucher, dan pesanan]
    INT[Pembayaran dan pengiriman]
    KNT[Konten dan pengaturan]
    FWK[Infrastruktur Laravel]

    AKUN -->|"kepemilikan keranjang dan pesanan, alamat"| BLJ
    AKUN -->|"wishlist, ulasan, pelaku perubahan stok"| KAT
    KAT -->|"SKU, snapshot item, cakupan voucher"| BLJ
    BLJ -->|"pesanan untuk pembayaran dan pengiriman"| INT
    BLJ -->|"item pembelian yang dirujuk ulasan"| KAT
```

Setiap panah ikhtisar merangkum hubungan antarmodul. Diagram berikut menempatkan setiap FK satu kali menurut kelompok tabel anak. Induk lintas kelompok ditampilkan kembali untuk memberi konteks. Sisi induk bernilai tepat satu saat FK wajib, atau nol atau satu saat nullable. Sisi anak bernilai nol sampai banyak, atau nol atau satu saat FK unik. Garis solid menandai FK yang menjadi bagian dari PK anak.

## Akun dan audit

```mermaid
erDiagram
    users {
        bigint id PK
        varchar email UK
        varchar google_id UK
    }
    customer_addresses {
        bigint id PK
        bigint user_id FK
    }
    notifications {
        bigint id PK
        bigint user_id FK
    }
    admin_activity_logs {
        bigint id PK
        bigint user_id FK
    }
    users ||..o{ customer_addresses : "user_id"
    users ||..o{ notifications : "user_id"
    users ||..o{ admin_activity_logs : "user_id"
```

## Katalog dan stok

```mermaid
erDiagram
    categories {
        bigint id PK
        bigint parent_id FK
        varchar slug UK
    }
    collections {
        bigint id PK
        varchar slug UK
    }
    products {
        bigint id PK
        bigint category_id FK
        varchar slug UK
        varchar sku UK
    }
    product_variants {
        bigint id PK
        bigint product_id FK
        varchar sku UK
    }
    product_images {
        bigint id PK
        bigint product_id FK
    }
    product_collections {
        bigint id PK
        bigint product_id FK
        bigint collection_id FK
    }
    stock_logs {
        bigint id PK
        bigint product_variant_id FK
        bigint user_id FK
    }
    wishlists {
        bigint id PK
        bigint user_id FK
        bigint product_id FK
    }
    product_reviews {
        bigint id PK
        bigint user_id FK
        bigint order_item_id FK
        bigint product_id FK
    }
    users {
        bigint id PK
        varchar email UK
        varchar google_id UK
    }
    order_items {
        bigint id PK
    }
    categories |o..o{ categories : "parent_id"
    categories |o..o{ products : "category_id"
    products ||..o{ product_images : "product_id"
    products ||..o{ product_variants : "product_id"
    product_variants ||..o{ stock_logs : "product_variant_id"
    users |o..o{ stock_logs : "user_id"
    users ||..o{ wishlists : "user_id"
    products ||..o{ wishlists : "product_id"
    products ||..o{ product_collections : "product_id"
    collections ||..o{ product_collections : "collection_id"
    users ||..o{ product_reviews : "user_id"
    order_items |o..o{ product_reviews : "order_item_id"
    products ||..o{ product_reviews : "product_id"
```

## Keranjang, voucher, dan pesanan

```mermaid
erDiagram
    carts {
        bigint id PK
        bigint user_id FK, UK
    }
    cart_items {
        bigint id PK
        bigint cart_id FK
        bigint product_id FK
        bigint product_variant_id FK
    }
    vouchers {
        bigint id PK
        varchar code UK
    }
    voucher_products {
        bigint id PK
        bigint voucher_id FK
        bigint product_id FK
    }
    voucher_categories {
        bigint id PK
        bigint voucher_id FK
        bigint category_id FK
    }
    orders {
        bigint id PK
        bigint user_id FK
        bigint customer_address_id FK
        varchar order_number UK
        bigint voucher_id FK
    }
    order_items {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        bigint product_variant_id FK
    }
    order_addresses {
        bigint id PK
        bigint order_id FK, UK
    }
    users {
        bigint id PK
        varchar email UK
        varchar google_id UK
    }
    products {
        bigint id PK
        varchar slug UK
        varchar sku UK
    }
    product_variants {
        bigint id PK
        varchar sku UK
    }
    customer_addresses {
        bigint id PK
    }
    categories {
        bigint id PK
        varchar slug UK
    }
    users ||..o| carts : "user_id"
    carts ||..o{ cart_items : "cart_id"
    products ||..o{ cart_items : "product_id"
    product_variants ||..o{ cart_items : "product_variant_id"
    users ||..o{ orders : "user_id"
    customer_addresses |o..o{ orders : "customer_address_id"
    vouchers |o..o{ orders : "voucher_id"
    orders ||..o{ order_items : "order_id"
    products |o..o{ order_items : "product_id"
    product_variants |o..o{ order_items : "product_variant_id"
    orders ||..o| order_addresses : "order_id"
    vouchers ||..o{ voucher_products : "voucher_id"
    products ||..o{ voucher_products : "product_id"
    vouchers ||..o{ voucher_categories : "voucher_id"
    categories ||..o{ voucher_categories : "category_id"
```

## Pembayaran dan pengiriman

```mermaid
erDiagram
    payments {
        bigint id PK
        bigint order_id FK, UK
        varchar provider_reference UK
        varchar create_request_id UK
    }
    payment_logs {
        bigint id PK
        bigint payment_id FK
        bigint order_id FK
    }
    shipments {
        bigint id PK
        bigint order_id FK, UK
        varchar biteship_order_id UK
    }
    shipment_trackings {
        bigint id PK
        bigint shipment_id FK
        varchar payload_hash UK
    }
    biteship_webhook_logs {
        bigint id PK
        varchar payload_hash UK
    }
    orders {
        bigint id PK
        varchar order_number UK
    }
    orders ||..o| payments : "order_id"
    payments |o..o{ payment_logs : "payment_id"
    orders |o..o{ payment_logs : "order_id"
    orders ||..o| shipments : "order_id"
    shipments ||..o{ shipment_trackings : "shipment_id"
```

## Konten dan pengaturan

```mermaid
erDiagram
    banners {
        bigint id PK
    }
    pages {
        bigint id PK
        varchar slug UK
    }
    site_settings {
        bigint id PK
        varchar key UK
    }
    new_product_pages {
        bigint id PK
    }
    new_product_gallery_images {
        bigint id PK
        bigint new_product_page_id FK
    }
    blog_articles {
        bigint id PK
        varchar slug UK
    }
    gallery_categories {
        bigint id PK
        varchar slug UK
    }
    gallery_images {
        bigint id PK
    }
    gallery_category_image {
        bigint gallery_image_id PK, FK
        bigint gallery_category_id PK, FK
    }
    email_notification {
        bigint id PK
        varchar email UK
    }
    new_product_pages ||..o{ new_product_gallery_images : "new_product_page_id"
    gallery_images ||--o{ gallery_category_image : "gallery_image_id"
    gallery_categories ||--o{ gallery_category_image : "gallery_category_id"
```

## Infrastruktur Laravel

```mermaid
erDiagram
    password_reset_tokens {
        varchar email PK
    }
    sessions {
        varchar id PK
    }
    cache {
        varchar key PK
    }
    cache_locks {
        varchar key PK
    }
    jobs {
        bigint id PK
    }
    job_batches {
        varchar id PK
    }
    failed_jobs {
        bigint id PK
        varchar uuid UK
    }
    personal_access_tokens {
        bigint id PK
        varchar token UK
    }
    migrations {
        integer id PK
    }
```

## Daftar FK fisik

Kolom induk seluruh FK adalah `id`. `UNIQUE` pada kolom anak dihitung dari constraint satu kolom. Kunci unik gabungan tetap dapat mengizinkan banyak baris anak per induk.

| Tabel anak | Kolom anak | Induk | NULL | Unik | ON DELETE |
|---|---|---|---|---|---|
| `customer_addresses` | `user_id` | `users.id` | Tidak | Tidak | `CASCADE` |
| `notifications` | `user_id` | `users.id` | Tidak | Tidak | `CASCADE` |
| `admin_activity_logs` | `user_id` | `users.id` | Tidak | Tidak | `CASCADE` |
| `categories` | `parent_id` | `categories.id` | Ya | Tidak | `SET NULL` |
| `products` | `category_id` | `categories.id` | Ya | Tidak | `SET NULL` |
| `product_images` | `product_id` | `products.id` | Tidak | Tidak | `CASCADE` |
| `product_variants` | `product_id` | `products.id` | Tidak | Tidak | `CASCADE` |
| `stock_logs` | `product_variant_id` | `product_variants.id` | Tidak | Tidak | `CASCADE` |
| `stock_logs` | `user_id` | `users.id` | Ya | Tidak | `SET NULL` |
| `wishlists` | `user_id` | `users.id` | Tidak | Tidak | `CASCADE` |
| `wishlists` | `product_id` | `products.id` | Tidak | Tidak | `CASCADE` |
| `product_collections` | `product_id` | `products.id` | Tidak | Tidak | `CASCADE` |
| `product_collections` | `collection_id` | `collections.id` | Tidak | Tidak | `CASCADE` |
| `product_reviews` | `user_id` | `users.id` | Tidak | Tidak | `CASCADE` |
| `product_reviews` | `order_item_id` | `order_items.id` | Ya | Tidak | `SET NULL` |
| `product_reviews` | `product_id` | `products.id` | Tidak | Tidak | `CASCADE` |
| `carts` | `user_id` | `users.id` | Tidak | Ya | `CASCADE` |
| `cart_items` | `cart_id` | `carts.id` | Tidak | Tidak | `CASCADE` |
| `cart_items` | `product_id` | `products.id` | Tidak | Tidak | `CASCADE` |
| `cart_items` | `product_variant_id` | `product_variants.id` | Tidak | Tidak | `CASCADE` |
| `orders` | `user_id` | `users.id` | Tidak | Tidak | `RESTRICT` |
| `orders` | `customer_address_id` | `customer_addresses.id` | Ya | Tidak | `SET NULL` |
| `orders` | `voucher_id` | `vouchers.id` | Ya | Tidak | `SET NULL` |
| `order_items` | `order_id` | `orders.id` | Tidak | Tidak | `CASCADE` |
| `order_items` | `product_id` | `products.id` | Ya | Tidak | `SET NULL` |
| `order_items` | `product_variant_id` | `product_variants.id` | Ya | Tidak | `SET NULL` |
| `order_addresses` | `order_id` | `orders.id` | Tidak | Ya | `CASCADE` |
| `voucher_products` | `voucher_id` | `vouchers.id` | Tidak | Tidak | `CASCADE` |
| `voucher_products` | `product_id` | `products.id` | Tidak | Tidak | `CASCADE` |
| `voucher_categories` | `voucher_id` | `vouchers.id` | Tidak | Tidak | `CASCADE` |
| `voucher_categories` | `category_id` | `categories.id` | Tidak | Tidak | `CASCADE` |
| `payments` | `order_id` | `orders.id` | Tidak | Ya | `CASCADE` |
| `payment_logs` | `payment_id` | `payments.id` | Ya | Tidak | `SET NULL` |
| `payment_logs` | `order_id` | `orders.id` | Ya | Tidak | `SET NULL` |
| `shipments` | `order_id` | `orders.id` | Tidak | Ya | `CASCADE` |
| `shipment_trackings` | `shipment_id` | `shipments.id` | Tidak | Tidak | `CASCADE` |
| `new_product_gallery_images` | `new_product_page_id` | `new_product_pages.id` | Tidak | Tidak | `CASCADE` |
| `gallery_category_image` | `gallery_image_id` | `gallery_images.id` | Tidak | Tidak | `CASCADE` |
| `gallery_category_image` | `gallery_category_id` | `gallery_categories.id` | Tidak | Tidak | `CASCADE` |

Jumlah aksi `ON DELETE` adalah 28 `CASCADE`, 10 `SET NULL`, dan satu `RESTRICT`. Migrasi tidak mendeklarasikan aksi `ON UPDATE` khusus. [Migrasi Laravel](../../database/migrations)

## Tautan logis

- `sessions.user_id` adalah pengenal pengguna terindeks tanpa FK. `password_reset_tokens.email` adalah PK teks tanpa FK ke akun. [Migrasi akun dan sesi](../../database/migrations/0001_01_01_000000_create_users_table.php)
- `personal_access_tokens.tokenable_type` dan `tokenable_id` menunjuk pemilik polimorfik Sanctum. Satu FK fisik tidak mewakili pasangan tersebut. [Migrasi token](../../database/migrations/2026_05_02_153538_create_personal_access_tokens_table.php)
- `stock_logs.reference_type/reference_id`, `notifications.reference_type/reference_id`, dan `admin_activity_logs.reference_type/reference_id` menyimpan referensi konteks. Log stok dan notifikasi mendeklarasikan `MorphTo`. Penulis menyimpan label seperti `order` atau `manual_adjustment`, dan tidak ditemukan pemetaan morph untuk label itu. Audit memakai nama rute. [Log stok](../../app/Models/StockLog.php) · [Notifikasi](../../app/Models/Notification.php) · [Penulis log](../../app/Actions/Stock/FinalizeReservedStockAction.php) · [Penulis notifikasi](../../app/Services/Notifications/NotificationService.php) · [Audit](../../app/Http/Middleware/LogAdminActivity.php)
- Biteship mengorelasikan penerimaan webhook dengan kiriman lewat ID order provider, ID pelacakan, atau nomor resi. Tabel penerimaan tidak punya FK pengiriman. [Penerapan webhook](../../app/Services/Admin/ShipmentManagementService.php)
- `Product::primaryImage()` adalah relasi tersaring `is_primary`. Database mengizinkan beberapa baris gambar dengan penanda tersebut. Alamat utama juga ditangani aplikasi tanpa keunikan pada pasangan pengguna dan penanda. [Model produk](../../app/Models/Product.php) · [Layanan alamat](../../app/Services/Customer/AddressService.php)
