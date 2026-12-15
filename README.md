# SIVARA LMS — WildCard Submission (Pemrograman Mobile)

Repositori monorepo ini merupakan paket pengumpulan **WildCard Mata Kuliah Pemrograman Mobile** (Primakara University) oleh **I Putu Aditya Satriawan (NIM: 2201010062)** yang menyatukan aplikasi mobile siswa (**SIVARA Student Mobile**) beserta layanan backend (**SIVARA Backend**) dan web dashboard (**SIVARA Frontend**) pada snapshot branch yang saling selaras.

> **Laporan Lengkap WildCard (DOCX — dengan Cover Primakara University)**: [`docs/2201010062_I_Putu_Aditya_Satriawan_Laporan_WildCard_Pemrograman_Mobile.docx`](docs/2201010062_I_Putu_Aditya_Satriawan_Laporan_WildCard_Pemrograman_Mobile.docx)  
> **Versi Markdown (pratinjau langsung di GitHub)**: [`docs/LAPORAN_WILDCARD_PEMROGRAMAN_MOBILE.md`](docs/LAPORAN_WILDCARD_PEMROGRAMAN_MOBILE.md)

## Preview Tampilan Aplikasi Mobile

| Pilih Sekolah & QR | Beranda Siswa | Pemberitahuan (FCM) | Kumpul Tugas (Native) | Detail Materi (PDF & YT) | Ujian CBT |
| :---: | :---: | :---: | :---: | :---: | :---: |
| ![QR](docs/screenshots/01-pilih-sekolah-qr.jpg) | ![Beranda](docs/screenshots/03-beranda-siswa.jpg) | ![Notifikasi](docs/screenshots/04-notifikasi-inbox.jpg) | ![Tugas](docs/screenshots/07-detail-kumpul-tugas.jpg) | ![Materi](docs/screenshots/08-detail-materi-pdf-youtube.jpg) | ![Ujian](docs/screenshots/09-ujian-online.jpg) |

*(Lihat seluruh 9 screenshot beresolusi penuh di [`docs/screenshots/`](docs/screenshots/)).*

## Struktur Repositori

```text
sivara-lms-wildcard-submission/
├── sivara-student-mobile/   # Aplikasi Mobile Siswa (React Native 0.88 + Expo SDK 58)
├── sivara-backend/          # REST API & Push Notification Service (NestJS 11, branch feat/push-notifications)
├── sivara-frontend/         # Web Dashboard Admin & Guru (React 19 + Vite 7, branch mobile-app-adjust)
└── docs/                    # Laporan WildCard, screenshot UI, spesifikasi mobile, & panduan uji notifikasi
    ├── LAPORAN_WILDCARD_PEMROGRAMAN_MOBILE.md
    ├── PREVIEW_FITUR_NATIVE_MOBILE.md
    ├── PANDUAN_TESTING_NOTIFIKASI_LOCAL.md
    ├── mobile-app-spec/
    └── screenshots/
```

## Ringkasan Komponen & Tech Stack

### 1. `sivara-student-mobile` (Fokus Utama WildCard)
Aplikasi mobile portal siswa berbasis **React Native (0.88)** dan **Expo SDK 58** dengan fitur:
- **Multi-Tenant Onboarding & QR Scanner**: validasi sekolah lewat kode slug atau pindai QR Code kamera (`expo-camera`).
- **Push Notification Real-Time (FCM / Expo Push Gateway)**: registrasi device token otomatis, 5 Android Notification Channels, kotak masuk notifikasi, dan tap-to-navigate.
- **Pengumpulan Tugas Native**: ambil foto via kamera, pilih galeri, atau unggah dokumen (`expo-image-picker`, `expo-document-picker`, kompresi & konversi JPEG otomatis via `expo-image-manipulator`).
- **Unduh & Pratinjau Berkas + Video YouTube In-App**: download PDF/berkas materi terautentikasi (`expo-file-system`, `expo-sharing`) dan pemutar YouTube in-app (`react-native-webview`).
- **Akademik Lengkap & Caching Lokal**: jadwal KBM harian/mingguan (WITA), daftar kelas, tugas, materi, ujian CBT (timer & auto-submit), nilai, serta caching data dengan **TanStack React Query + AsyncStorage** dan **Zustand**.

### 2. `sivara-backend` (`feat/push-notifications`)
Backend multi-tenant berbasis **NestJS 11**, **TypeORM**, **PostgreSQL**, dan **Redis/BullMQ** dengan modul **Push Notification** (`firebase-admin` / FCM + fallback Expo Push Gateway), manajemen device token, cron pengingat otomatis, serta storage lampiran tugas/materi.

### 3. `sivara-frontend` (`mobile-app-adjust`)
Web portal berbasis **React 19**, **Vite 7**, dan **Material UI 7** untuk pengelolaan akademik oleh Admin dan Guru (termasuk pembuatan tugas/materi/ujian, pratinjau lampiran siswa, penilaian, dan pemicu notifikasi ke aplikasi mobile).

## Cara Menjalankan Secara Lokal

### Prasyarat
- Node.js >= 20 & npm
- PostgreSQL & Redis (untuk backend)
- Expo Go di perangkat Android/iOS atau Android Emulator

### 1. Jalankan Backend (`sivara-backend`)
```bash
cd sivara-backend
cp .env.example .env
# Sesuaikan konfigurasi database, Redis, JWT_SECRET, dan storage di .env
npm install
npm run start:dev
```
Default API berjalan di `http://localhost:3001/api`.

### 2. Jalankan Frontend Web (`sivara-frontend`)
```bash
cd sivara-frontend
npm install
npm run dev
```

### 3. Jalankan Aplikasi Mobile (`sivara-student-mobile`)
```bash
cd sivara-student-mobile
npm install
# Sesuaikan EXPO_PUBLIC_API_URL di .env dengan IP LAN backend lokal
npm run start
```
Buka menggunakan **Expo Go** atau tekan `a` untuk Android Emulator.

## Dokumentasi & Laporan
- [Laporan WildCard Pemrograman Mobile](docs/LAPORAN_WILDCARD_PEMROGRAMAN_MOBILE.md)
- [Preview Fitur Native Mobile](docs/PREVIEW_FITUR_NATIVE_MOBILE.md)
- [Panduan Testing Notifikasi Lokal](docs/PANDUAN_TESTING_NOTIFIKASI_LOCAL.md)
- [Spesifikasi Aplikasi Mobile & Kontrak API](docs/mobile-app-spec/README.md)
