# Laporan Pengumpulan WildCard — Mata Kuliah Pemrograman Mobile

| Informasi | Detail |
| :--- | :--- |
| **Nama Mahasiswa** | I Putu Aditya Satriawan |
| **NIM** | 2201010062 |
| **Mata Kuliah** | Pemrograman Mobile (SI23P0704-MLM1-20261) |
| **Dosen Pengampu** | I Putu Satwika, M.Kom. |
| **Institusi** | Primakara University |
| **Nama Aplikasi** | **SIVARA Student Mobile** (SIVARA LMS Ecosystem) |
| **Repositori Source Code** | https://github.com/putuadityadev/sivara-lms-wildcard-submission |

---

## 1. Latar Belakang & Tujuan

**SIVARA LMS** merupakan platform *Learning Management System* berbasis arsitektur **multi-tenant** yang digunakan untuk mengelola kegiatan belajar mengajar sekolah (manajemen kelas, jadwal KBM, materi pembelajaran, penugasan, ujian berbasis komputer/CBT, serta penilaian). Meskipun portal web sudah tersedia untuk Admin, Guru, dan Siswa, mayoritas siswa mengakses kegiatan belajar harian melalui smartphone.

**SIVARA Student Mobile** dikembangkan sebagai aplikasi mobile khusus portal siswa untuk menjawab kebutuhan berikut:
1. Memberikan akses cepat, responsif, dan *mobile-first* terhadap jadwal KBM, materi belajar, tugas, ujian CBT, dan nilai akademik siswa.
2. Menghadirkan **notifikasi real-time (Push Notification)** langsung ke perangkat siswa ketika guru membuat tugas baru, menilai tugas, mengunggah materi, mempublikasikan ujian, atau saat tenggat tugas mendekati batas waktu.
3. Memanfaatkan kapabilitas **fitur native perangkat mobile** seperti kamera untuk pemindaian QR Code sekolah, kamera & galeri untuk foto tugas (dengan kompresi gambar otomatis), pemilih dokumen, pengunduhan & pratinjau berkas lokal, serta pemutar video in-app.

---

## 2. Arsitektur Sistem

Aplikasi mobile terintegrasi secara *end-to-end* dengan layanan backend multi-tenant (`sivara-backend` branch `feat/push-notifications`) dan web dashboard guru/admin (`sivara-frontend` branch `mobile-app-adjust`). Setiap permintaan API menyertakan header `X-Tenant-Context` untuk isolasi data antar sekolah serta `Authorization: Bearer <token>` dengan mekanisme *transparent token refresh queue*.

```mermaid
flowchart LR
    M["SIVARA Student Mobile\n(React Native + Expo SDK 58)"] -->|"REST API + JWT + X-Tenant-Context"| B["SIVARA Backend\n(NestJS 11 Multi-Tenant)"]
    W["SIVARA Web Dashboard\n(React 19 + Vite 7)"] -->|"Admin & Guru Actions"| B
    B --> PG[("PostgreSQL\n(Central + Per-Tenant DB)")]
    B --> RD[("Redis + BullMQ\n(Queue & Cron)")]
    B --> S3[("Object Storage\n(Cloudflare R2 / S3)")]
    B -->|"FCM Admin SDK /\nExpo Push Gateway"| PUSH["Push Notification\nService"]
    PUSH -->|"Real-Time Push +\n5 Android Channels"| M
```

---

## 3. Tech Stack

### 3.1 Aplikasi Mobile (`sivara-student-mobile`)
- **Framework & Runtime**: React Native `0.88.1`, Expo SDK `58`, React `19.3.0`, TypeScript `6.0`
- **Navigasi**: Expo Router `58` (file-based routing dengan grup `(auth)`, `(app)/(tabs)`, dan modal sheet detail)
- **State Management & Caching**: TanStack React Query `v5` + `@tanstack/query-async-storage-persister`, Zustand `v5`, AsyncStorage
- **Networking & Validasi**: Axios (dengan interceptor `X-Tenant-Context` & auto-refresh JWT 401), Zod `v4`
- **Modul Native Perangkat**:
  - `expo-notifications` & `expo-device` (FCM/Expo Push Notification + Android Notification Channels)
  - `expo-camera` (pemindai QR Code sekolah)
  - `expo-image-picker` & `expo-image-manipulator` (kamera/galeri tugas + resize/konversi JPEG otomatis)
  - `expo-document-picker` (lampiran dokumen PDF, Office, ZIP)
  - `expo-file-system` & `expo-sharing` (unduh berkas terautentikasi ke cache lokal & buka via viewer/share sheet)
  - `react-native-webview` (pemutar video YouTube di dalam layar materi)
- **UI & Tipografi**: `StyleSheet` berbasis design tokens (`src/theme/`), `@expo-google-fonts/poppins`, `@tabler/icons-react-native`, `react-native-svg`

### 3.2 Backend (`sivara-backend` — branch `feat/push-notifications`)
- NestJS `11`, TypeScript, TypeORM, PostgreSQL (arsitektur database per-tenant + central DB), Redis & BullMQ, `firebase-admin` (FCM) + fallback Expo Push Gateway, `@nestjs/schedule` (cron pengingat tenggat & jadwal harian), Multer + AWS SDK S3 / Cloudflare R2.

### 3.3 Web Dashboard (`sivara-frontend` — branch `mobile-app-adjust`)
- React `19`, Vite `7`, Material UI `7`, Axios — digunakan oleh Admin & Guru untuk mengelola kelas, mengunggah materi, membuat tugas, meninjau lampiran jawaban siswa (`SubmissionPreviewModal`), mempublikasikan ujian CBT, serta memicu push notification ke aplikasi siswa.

---

## 4. Fitur Native Perangkat yang Diimplementasikan

| # | Fitur Native | Modul / API | Perilaku & Implementasi |
| :---: | :--- | :--- | :--- |
| 1 | **Push Notification Real-Time (FCM / Expo)** | `expo-notifications`, `expo-device`, `firebase-admin` | Setelah login, aplikasi meminta izin notifikasi, mengambil token perangkat, dan mendaftarkannya ke `POST /notifications/device-token` (serta menghapusnya saat logout). Mendukung banner foreground, system tray background, dan tap-to-navigate langsung ke layar Tugas/Materi/Ujian. |
| 2 | **5 Android Notification Channels** | `Notifications.setNotificationChannelAsync` | Membuat 5 channel khusus: **Jadwal & Pengingat Ujian** (`MAX`), **Tugas & Nilai Siswa** (`HIGH`), **Materi & Modul Belajar**, **Jadwal KBM Hari Ini**, dan **Pemberitahuan Umum** (`DEFAULT`). |
| 3 | **Pemindai QR Code Sekolah** | `expo-camera` (`src/app/(auth)/scan.tsx`, `src/lib/schoolQr.ts`) | Memindai QR sekolah berformat URL (`https://<slug>.sivara.id`), deep link (`sivara://school?tenant=<slug>`), maupun slug langsung, lalu memvalidasi profil sekolah ke `GET /school/public`. Dilengkapi penanganan izin kamera dan fallback input manual. |
| 4 | **Kumpul Tugas via Kamera, Galeri & Dokumen** | `expo-image-picker`, `expo-document-picker`, `expo-image-manipulator` (`src/lib/attachments.ts`) | Mengambil foto langsung dari kamera, memilih foto galeri, atau memilih dokumen (PDF, Word, Excel, PPT, TXT, ZIP hingga 25 MB). Foto otomatis diperkecil ke sisi terpanjang **1920 px** dan dikonversi ke **JPEG** (mengatasi format HEIC iOS) lalu diunggah dengan indikator progres real-time (`multipart/form-data`). |
| 5 | **Unduh & Pratinjau Berkas Terautentikasi** | `expo-file-system`, `expo-sharing` (`src/lib/fileDownload.ts`) | Mengunduh PDF materi dan berkas tugas melalui endpoint terautentikasi (`/material-details/:id/download`) ke cache lokal dengan auto-refresh JWT, kemudian membukanya via viewer bawaan perangkat atau native share sheet. |
| 6 | **Pemutar Video YouTube In-App** | `react-native-webview` (`src/components/YoutubePlayer.tsx`) | Memutar video pembelajaran YouTube langsung di dalam layar materi (rasio 16:9, mendukung layar penuh) sekaligus menandai progres materi sebagai *Sedang Dipelajari*. |

---

## 5. Tampilan Antarmuka Aplikasi (Screenshots)

Seluruh tangkapan layar berikut diambil langsung dari aplikasi **SIVARA Student Mobile** (`390×844` mobile viewport) dan tersimpan di direktori [`docs/screenshots/`](./screenshots/).

### 5.1 Onboarding Multi-Tenant (QR Sekolah) & Login Siswa

| 1. Pilih Sekolah & Pindai QR Code | 2. Login Akun Siswa (Tenant Tervalidasi) |
| :---: | :---: |
| ![Pilih Sekolah & QR](./screenshots/01-pilih-sekolah-qr.jpg) | ![Login Siswa](./screenshots/02-login-siswa.jpg) |

### 5.2 Beranda Siswa & Kotak Masuk Notifikasi Real-Time

| 3. Beranda / Dashboard Siswa | 4. Kotak Masuk Pemberitahuan (Push Inbox) |
| :---: | :---: |
| ![Beranda Siswa](./screenshots/03-beranda-siswa.jpg) | ![Kotak Masuk Notifikasi](./screenshots/04-notifikasi-inbox.jpg) |

### 5.3 Jadwal Belajar & Daftar Penugasan

| 5. Jadwal KBM Harian & Mingguan | 6. Daftar Tugas & Status Penilaian |
| :---: | :---: |
| ![Jadwal Belajar](./screenshots/05-jadwal-kelas.jpg) | ![Daftar Tugas](./screenshots/06-daftar-tugas.jpg) |

### 5.4 Fitur Native: Pengumpulan Tugas, Detail Materi (PDF/YouTube), & Ujian CBT

| 7. Pengumpulan Tugas (Kamera / Galeri / Dokumen) | 8. Detail Materi (Unduh PDF & Video YouTube) | 9. Daftar Ujian CBT Siswa |
| :---: | :---: | :---: |
| ![Pengumpulan Tugas](./screenshots/07-detail-kumpul-tugas.jpg) | ![Detail Materi](./screenshots/08-detail-materi-pdf-youtube.jpg) | ![Ujian CBT](./screenshots/09-ujian-online.jpg) |

---

## 6. Skenario Pengujian Fungsional

| Modul | Skenario Uji | Hasil |
| :--- | :--- | :---: |
| **Tenant & Auth** | Input kode sekolah / scan QR `spensixkita` → validasi `GET /school/public` → login siswa → persistensi sesi & auto-refresh JWT | Lulus |
| **Push Notification** | Login siswa → registrasi device token ke backend → guru membuat tugas / menilai / publish ujian di web → push diterima di perangkat & masuk ke inbox | Lulus |
| **Pengumpulan Tugas** | Buka detail tugas → tab Pengumpulan → pilih Kamera/Galeri/Dokumen → kompresi JPEG otomatis → unggah `multipart/form-data` → guru meninjau di web | Lulus |
| **Materi Pembelajaran** | Buka detail materi → unduh PDF terautentikasi ke cache → buka pratinjau / putar video YouTube in-app → perbarui status progres | Lulus |
| **Jadwal & Ujian CBT** | Filter jadwal per hari (Senin–Sabtu, zona waktu WITA), tampilkan status ujian (`Tersedia`, `Mendatang`, `Selesai`), token ujian, dan nilai | Lulus |

Panduan rinci pengujian lokal tersedia pada:
- [Preview Fitur Native Mobile](./PREVIEW_FITUR_NATIVE_MOBILE.md)
- [Panduan Testing Notifikasi Lokal](./PANDUAN_TESTING_NOTIFIKASI_LOCAL.md)
- [Spesifikasi Arsitektur & Kontrak API](./mobile-app-spec/README.md)

---

## 7. Penutup

Melalui integrasi antara **React Native (Expo SDK 58)** pada aplikasi mobile, **NestJS Multi-Tenant + FCM** pada backend, serta **React + Vite** pada portal web guru/admin, **SIVARA Student Mobile** menghadirkan pengalaman belajar mobile yang utuh, responsif, dan memanfaatkan fitur native perangkat secara nyata. Seluruh kode sumber beserta riwayat pengembangannya dapat ditinjau secara terbuka pada repositori GitHub di atas.
