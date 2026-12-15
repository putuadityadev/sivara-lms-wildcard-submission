# Panduan Testing Lokal — Akun & Notifikasi (Tenant `spensixkita`)

> Sumber: **dicek langsung ke database lokal** `sivara_tenant_spensixkita` (localhost:5434) pada 2026-11-17.
> Database lokal ini **bukan** hasil `npm run seed:master` — akun dari seeder (`seeders/04–06`) tidak ada di DB.
> Khusus dev lokal — jangan dipakai di production.

## 1. URL

| Komponen | URL |
|---|---|
| Web (frontend) | http://spensixkita.localhost:3000 |
| Backend API | http://localhost:3001/api (Swagger aktif: `/api` docs sesuai konfigurasi) |
| Mobile (`.env`) | `EXPO_PUBLIC_API_URL=http://192.168.1.2:3001/api`, tenant `spensixkita` |

Login **memakai email** (bukan NIS/NIP) di web maupun mobile.

## 2. Akun (password terverifikasi dengan bcrypt ke DB)

### Admin, Kepala Sekolah, Guru

| Role | Nama | Email | Password |
|---|---|---|---|
| ADMIN | Administrator Spensix | `admin@spensixkita.sch.id` | `Password123!` |
| PRINCIPAL | Dra. Hj. Sri Wahyuni, M.Pd. | `kepsek@spensixkita.sch.id` | `Password123!` |
| TEACHER | Budi Santoso, S.Pd. | `budi.santoso@spensixkita.sch.id` | `Password123!` |
| TEACHER | Ahmad Dahlan, S.Kom. | `ahmad.dahlan@spensixkita.sch.id` | `Password123!` |
| TEACHER | Siti Aminah, M.Pd. | `siti.aminah@spensixkita.sch.id` | tidak diketahui (bukan password umum) |

### Siswa

| Nama | Email | Kelas | Password |
|---|---|---|---|
| Aditya Pratama | `aditya.pratama@spensixkita.sch.id` | 9A | `Password123!` |
| Putri Ayu Lestari | `putri.ayu@spensixkita.sch.id` | 9A | `Password123!` |
| Rizky Ramadhan | `rizky.ramadhan@spensixkita.sch.id` | 8A | `Password123!` |
| I Putu Aditya Satriawan | `adityamph1@gmail.com` | 8A | tidak diketahui (akun pribadi) |

### Course aktif (guru → kelas)

| Course | Kelas | Guru | Siswa aktif |
|---|---|---|---|
| Matematika 9A | 9A | Budi Santoso | 2 |
| Bahasa Inggris 8A | 8A | Budi Santoso | 2 |
| Bahasa Indonesia 8A / 9A | 8A / 9A | Siti Aminah | 2 |
| Ilmu Pengetahuan Alam 8A | 8A | Siti Aminah | 2 |

**Rekomendasi untuk testing notifikasi:** guru **Budi Santoso** → course **Matematika 9A**, siswa **Aditya Pratama** (9A) di mobile.
Untuk kelas 8A: Budi → **Bahasa Inggris 8A**, siswa **Rizky Ramadhan**.

> Kalau ingin memakai data dari seeder (`seed:master`: Pak Dodi, 32 siswa 7A, password `Teacher123!`/`Student123!`), jalankan `cd sivara-backend && npm run seed:master`. Seeder bersifat upsert dan **akan menambah** data ke DB ini.

## 3. Notifikasi yang berfungsi

Push hanya dikirim ke **siswa** (lewat `sendToClass` → siswa terdaftar aktif di kelas). Guru dan admin tidak menerima push.

| Tipe | Channel Android | Pemicu | Cara mencoba |
|---|---|---|---|
| `ASSIGNMENT_NEW` | `sivara_assignments` | Guru membuat tugas di course | Login Budi (web) → course Matematika 9A → buat tugas baru |
| `MATERIAL_NEW` | `sivara_materials` | Guru menambah materi yang terhubung ke course | Login Budi → tambah materi dan pilih course Matematika 9A |
| `EXAM_SCHEDULED` | `sivara_exams` | Guru membuat ujian berstatus **PUBLISHED** dengan `course_id` | Login guru → buat ujian, pilih course, publish |
| `ASSIGNMENT_GRADED` | `sivara_assignments` | Guru menilai pengumpulan tugas siswa | Siswa kumpulkan tugas (mobile) → guru menilai (web) |
| `ASSIGNMENT_DUE_SOON` | `sivara_assignments` | Cron **tiap jam**: tugas aktif dengan tenggat dalam 24 jam | Buat tugas dengan tenggat besok, tunggu jam berikutnya |
| `SCHEDULE_TODAY` | `sivara_schedules` | Cron **06:00 Senin–Sabtu** | Tunggu 06:00 atau panggil manual (lihat catatan) |
| `GENERAL` | `sivara_general` | Belum ditemukan pemicu otomatis di kode | — |

Catatan:
- Pengiriman push dibungkus `try/catch` tanpa log (`// Non-blocking`). Kalau notifikasi tidak datang, error tidak terlihat; cek log backend level `debug` dan tabel `notifications` / `device_tokens`.
- Item notifikasi tetap tersimpan di inbox (`GET /notifications`) walau push gagal.
- Cron butuh backend sedang berjalan dan tenant berstatus `ACTIVE`.

## 4. Prasyarat sebelum testing

1. **Redis** di `localhost:6379`:
   `docker run -d --name sivara-redis -p 6379:6379 --restart unless-stopped redis:7-alpine`
2. **PostgreSQL** di `localhost:5434`, database `sivara_central` dan `sivara_tenant_spensixkita` (user `postgres`, password `root`).
3. Seed data tenant (jika DB kosong): `cd sivara-backend && npm run seed:master`
   (memakai `TENANT_DB_NAME`, default `sivara_tenant_spensixkita`).
4. Backend: `npm run start:dev` (port 3001).
5. Mobile harus **development build / APK**, bukan Expo Go (push remote Android tidak jalan di Expo Go sejak SDK 53).
6. Emulator harus image **Google Play / Google APIs**.
7. Di `src/lib/notifications.ts` guard `if (!Device.isDevice) return null` harus diubah supaya emulator mendaftarkan token.

## 5. Alur uji end-to-end

1. Login di mobile sebagai siswa `aditya.pratama@spensixkita.sch.id` / `Password123!` (kelas 9A).
2. Pastikan log `[Push] Registered Native FCM Token` muncul dan `POST /notifications/device-token` sukses (token tersimpan di `device_tokens`).
3. Login di web sebagai `budi.santoso@spensixkita.sch.id` / `Password123!` → http://spensixkita.localhost:3000.
4. Buat tugas / materi / ujian untuk course **Matematika 9A**.
5. Di emulator, notifikasi harus muncul (foreground: banner; background/kill: system tray). Tap notifikasi harus membuka rute `data.route` (`/assignments`, `/materials`, `/exams`).
6. Uji `ASSIGNMENT_GRADED`: siswa kumpulkan tugas → guru menilai → notifikasi nilai.

## 6. Troubleshooting singkat

| Gejala | Penyebab umum |
|---|---|
| `ECONNREFUSED :6379` | Redis tidak jalan / port tidak dipublish ke 6379 |
| `ECONNREFUSED :5434` | Postgres tidak jalan |
| Mobile network error di APK release | Cleartext HTTP diblokir; pakai build debug atau `usesCleartextTraffic` |
| Token tidak terdaftar di emulator | Guard `Device.isDevice` belum diubah |
| Push tidak datang tapi inbox terisi | Token FCM tidak valid / project Firebase tidak cocok (harus `sivara-mobile`) |
