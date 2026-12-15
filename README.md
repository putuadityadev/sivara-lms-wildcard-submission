# SIVARA LMS — WildCard Submission (Pemrograman Mobile)

Repositori monorepo ini merupakan paket pengumpulan **WildCard Mata Kuliah Pemrograman Mobile** (Primakara University) yang menyatukan aplikasi mobile siswa (**SIVARA Student Mobile**) beserta layanan backend (**SIVARA Backend**) dan web dashboard (**SIVARA Frontend**) pada snapshot branch yang saling selaras.

## Struktur Repositori

```text
sivara-lms-wildcard-submission/
├── sivara-student-mobile/   # Aplikasi Mobile Siswa (React Native + Expo Router)
├── sivara-backend/          # REST API & Push Notification Service (NestJS, branch feat/push-notifications)
├── sivara-frontend/         # Web Dashboard Admin & Guru (React + Vite, branch mobile-app-adjust)
└── docs/                    # Spesifikasi aplikasi mobile, panduan uji notifikasi, & preview fitur native
    ├── mobile-app-spec/
    ├── PANDUAN_TESTING_NOTIFIKASI_LOCAL.md
    └── PREVIEW_FITUR_NATIVE_MOBILE.md
```

## Ringkasan Komponen & Tech Stack

### 1. `sivara-student-mobile` (Fokus Utama WildCard)
Aplikasi mobile portal siswa berbasis **React Native (0.88)** dan **Expo SDK 58** dengan fitur:
- Autentikasi siswa & persistensi sesi aman (`expo-secure-store`) dengan refresh token otomatis.
- Integrasi penuh dengan REST API backend SIVARA (multi-tenant).
- Push notification real-time berbasis **Expo Notifications / FCM** lengkap dengan registrasi device token dan kotak masuk notifikasi.
- Pembelajaran & akademik siswa: jadwal mingguan, materi pembelajaran, pengumpulan tugas (kamera, galeri, dokumen via `expo-camera`, `expo-image-picker`, `expo-document-picker`, `expo-image-manipulator`), serta ujian dengan fitur auto-submit dan keep-awake.
- Offline caching & sinkronisasi state menggunakan **TanStack React Query + AsyncStorage** serta **Zustand**.

### 2. `sivara-backend` (`feat/push-notifications`)
Backend multi-tenant berbasis **NestJS 11**, **TypeORM**, **PostgreSQL**, dan **Redis/BullMQ** yang mencakup:
- Modul autentikasi JWT, manajemen kelas, materi, tugas & pengumpulan tugas, serta ujian.
- Modul **Push Notification** (`firebase-admin` / FCM + fallback Expo Push Gateway), manajemen device token, dan trigger notifikasi event.

### 3. `sivara-frontend` (`mobile-app-adjust`)
Web portal berbasis **React 19**, **Vite 7**, dan **Material UI 7** untuk pengelolaan akademik oleh admin dan guru (termasuk modul penilaian tugas, manajemen ujian, dan sinkronisasi data untuk aplikasi mobile).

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

## Dokumentasi Tambahan
- [Spesifikasi Aplikasi Mobile](docs/mobile-app-spec/README.md)
- [Panduan Testing Notifikasi Lokal](docs/PANDUAN_TESTING_NOTIFIKASI_LOCAL.md)
- [Preview Fitur Native Mobile](docs/PREVIEW_FITUR_NATIVE_MOBILE.md)
