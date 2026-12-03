# Autentikasi

Tumbler memakai guard sesi `web` untuk storefront, pengaturan akun, dan panel admin. Fortify menyediakan login kata sandi, registrasi, reset kata sandi, verifikasi email, konfirmasi kata sandi, dan autentikasi dua faktor (2FA). Socialite menangani masuk dengan Google. [Konfigurasi Fortify](../../config/fortify.php#L18) · [Provider Fortify](../../app/Providers/FortifyServiceProvider.php#L31)

## Masuk dan membuat akun

```mermaid
flowchart TD
    Start[Pengunjung] --> Choice{Pilih cara masuk}
    Choice -->|Kata sandi| Password[Fortify memeriksa akun aktif dan hash]
    Password -->|Ditolak| Return[Halaman masuk]
    Password -->|Lolos| TwoFactor{2FA Fortify sudah aktif?}
    TwoFactor -->|Ya| Challenge[Periksa kode autentikator atau kode pemulihan]
    Challenge -->|Ditolak| Challenge
    Challenge -->|Lolos| Session[Sesi web]
    TwoFactor -->|Tidak| Session
    Choice -->|Google| Google[Socialite menerima hasil Google]
    Google -->|Gagal| Return
    Google -->|Berhasil| Link[Temukan atau buat akun dan tandai email terverifikasi]
    Link --> Active{Akun aktif?}
    Active -->|Tidak| Return
    Active -->|Ya| Session
    Session --> Access[Middleware rute tujuan memeriksa akses]
```

- Registrasi email membuat akun `customer` aktif berdasarkan default skema. Fortify memvalidasi nama, email unik, kata sandi, dan konfirmasinya. Kolom kata sandi memakai cast `hashed`. Aturan aplikasi di lingkungan production menetapkan minimum enam karakter dan `uncompromised`. Laravel memakai minimum delapan karakter ketika callback aplikasi mengembalikan `null`. [CreateNewUser.php](../../app/Actions/Fortify/CreateNewUser.php#L20) · [PasswordValidationRules.php](../../app/Concerns/PasswordValidationRules.php#L15) · [AppServiceProvider.php](../../app/Providers/AppServiceProvider.php#L46) · [User.php](../../app/Models/User.php#L64) · [Migrasi pengguna](../../database/migrations/0001_01_01_000000_create_users_table.php#L14)
- Login kata sandi mencocokkan email dan status aktif sebelum memeriksa hash. Untuk navigasi biasa, tujuan yang tersimpan di sesi didahulukan. Tujuan cadangannya dashboard admin untuk `admin` dan profil pelanggan untuk `customer`. [Provider Fortify](../../app/Providers/FortifyServiceProvider.php#L41) · [LoginResponse.php](../../app/Http/Responses/LoginResponse.php#L13)
- Rute Google tersedia untuk tamu. Callback mencari `google_id`, lalu email. Jika perlu, callback membuat akun dengan kata sandi acak. Callback memperbarui kaitan akun dan verifikasi email, memeriksa `is_active`, lalu login dengan opsi ingat sesi dan meregenerasi sesi. Tujuan cadangannya dashboard admin atau beranda. [Rute Google](../../routes/web.php#L56) · [GoogleAuthController.php](../../app/Http/Controllers/Auth/GoogleAuthController.php#L20)

## Verifikasi, pemulihan, dan 2FA

```mermaid
flowchart TD
    Register[Daftar lewat email] --> Pending[Akun tanpa verifikasi email]
    Change[Ubah alamat email] --> Pending
    Pending --> Signed[Fortify memeriksa tautan verifikasi bertanda tangan]
    Signed -->|Sah| Verified[Email terverifikasi]
    Signed -->|Ditolak| Pending
    Verified --> Protected[Rute yang mensyaratkan verified]
    Forgot[Minta reset kata sandi] --> Token[Broker memeriksa token dan masa berlaku]
    Token -->|Sah| Reset[Validasi dan simpan hash kata sandi baru]
    Token -->|Ditolak| Retry[Ajukan reset kembali]
```

- Broker reset mengatur token 60 menit serta jeda penerbitan 60 detik. Perubahan email mengosongkan `email_verified_at`. Rute pelanggan yang memakai `verified` memerlukan status verifikasi yang baru. [auth.php](../../config/auth.php#L94) · [ResetUserPassword.php](../../app/Actions/Fortify/ResetUserPassword.php#L19) · [ProfileService.php](../../app/Services/Profile/ProfileService.php#L49) · [web.php](../../routes/web.php#L78)
- Fortify mendukung aktivasi 2FA dengan konfirmasi kata sandi dan konfirmasi kode autentikator. Login kata sandi untuk akun dengan 2FA aktif masuk ke halaman challenge. Jalur Google menggunakan login langsung dan tidak menjalankan challenge Fortify. Middleware panel admin memeriksa peran dan status aktif. Kewajiban MFA admin serta kebijakan penautan akun Google perlu ditetapkan sebelum diklaim sebagai kebijakan produksi. [fortify.php](../../config/fortify.php#L146) · [SecurityController.php](../../app/Http/Controllers/Settings/SecurityController.php#L20) · [GoogleAuthController.php](../../app/Http/Controllers/Auth/GoogleAuthController.php#L55) · [EnsureUserIsAdmin.php](../../app/Http/Middleware/EnsureUserIsAdmin.php#L11)

| Operasi | Batas di aplikasi |
| --- | --- |
| Login kata sandi | 5 percobaan per menit per email yang dinormalisasi dan IP |
| Challenge 2FA | 5 percobaan per menit per `login.id` pada sesi |
| Tautan dan pengiriman ulang verifikasi email | Default Fortify memasang `throttle:6,1` pada kedua rute dengan kunci pengguna |
| Pengubahan kata sandi | 6 permintaan per menit. Kata sandi saat ini wajib |

Limiter `admin-login` terdaftar di provider aplikasi. Login Fortify menggunakan limiter `login`. [Provider Fortify](../../app/Providers/FortifyServiceProvider.php#L93) · [Limiter Fortify](../../config/fortify.php#L117) · [AppServiceProvider.php](../../app/Providers/AppServiceProvider.php#L56) · [settings.php](../../routes/settings.php#L19) · [PasswordUpdateRequest.php](../../app/Http/Requests/Settings/PasswordUpdateRequest.php#L18)

## Sesi, cookie, dan API

- Grup `web` memakai sesi, enkripsi cookie dan proteksi pemalsuan permintaan Laravel. `appearance` dan `sidebar_state` dikecualikan dari enkripsi cookie. Default repo memakai penyimpanan sesi database, masa idle 120 menit, cookie `HttpOnly`, `SameSite=Lax`, dan `Secure` yang dikendalikan `SESSION_SECURE_COOKIE`. Enkripsi isi sesi di penyimpanan terpisah dari enkripsi cookie dan default-nya nonaktif. [bootstrap/app.php](../../bootstrap/app.php#L19) · [session.php](../../config/session.php#L21) · [Atribut cookie](../../config/session.php#L162)
- Penghapusan akun melalui pengaturan memerlukan kata sandi saat ini dan mengakhiri sesi aktif yang menggunakan form. Model menyimpan akun melalui soft delete. Pencabutan semua sesi pelanggan saat `is_active` berubah belum menjadi aturan middleware pelanggan. Kebijakan pencabutan sesi dan pemulihan akun perlu keputusan pemilik. [ProfileDeleteRequest.php](../../app/Http/Requests/Settings/ProfileDeleteRequest.php#L18) · [ProfileController.php](../../app/Http/Controllers/Settings/ProfileController.php#L54) · [User.php](../../app/Models/User.php#L19) · [web.php](../../routes/web.php#L78)
- `/api/user` menuntut `auth:sanctum`. Konfigurasi paket mendefinisikan guard `web` dan tanpa masa kedaluwarsa token global. Bootstrap tidak mengaktifkan `statefulApi()` dan sumber aplikasi tidak menunjukkan penerbitan personal access token. Dokumentasi integrasi klien memerlukan verifikasi tambahan sebelum bergantung pada endpoint ini. [api.php](../../routes/api.php#L8) · [sanctum.php](../../config/sanctum.php#L18) · [bootstrap/app.php](../../bootstrap/app.php#L19)

Kasus Pest yang tersedia mencakup login, throttling, challenge, tautan verifikasi dan reset tidak valid, konfirmasi kata sandi, serta perubahan profil. Rujuk [otorisasi](AUTHORIZATION.md) untuk aturan akses setelah sesi terbentuk. [AuthenticationTest.php](../../tests/Feature/Auth/AuthenticationTest.php#L25) · [EmailVerificationTest.php](../../tests/Feature/Auth/EmailVerificationTest.php#L24) · [PasswordResetTest.php](../../tests/Feature/Auth/PasswordResetTest.php#L44) · [SecurityTest.php](../../tests/Feature/Settings/SecurityTest.php#L28) · [ProfileUpdateTest.php](../../tests/Feature/Settings/ProfileUpdateTest.php#L81)
