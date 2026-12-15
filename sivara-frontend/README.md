# Sivara LMS Frontend

Sivara Learning Management System (LMS) — Platform Pembelajaran Terpadu Sekolah Menengah Pertama (SMP) di Indonesia. Dibangun dengan pendekatan desain modern, performa tinggi, dan prinsip UX *"Lebih Simple, Lebih Baik"*.

---

## 🚀 Arsitektur Multi-Role

Frontend Sivara LMS dirancang modular dan mendukung 4 peran civitas akademika:

1. **👨‍🏫 Guru (`teacher`)**: Modul lengkap untuk pengelolaan kelas, presensi kehadiran, penugasan & penilaian, modul materi ajar, serta ujian CBT.
2. **🎓 Siswa (`student`)**: Modul belajar siswa untuk akses jadwal KBM, pengumpulan tugas, unduh materi, ujian online, dan rekap nilai rapor.
3. **👔 Kepala Sekolah (`principal`)**: Dashboard eksekutif untuk supervisi kinerja guru, monitoring KBM rombel, dan laporan mutu sekolah.
4. **⚙️ Administrator (`admin`)**: Pusat kontrol manajemen pengguna (guru/siswa/staf), plotting akademik/mapel, dan pengaturan tenant sekolah.

---

## 🛠️ Teknologi Utama

- **Framework**: React 19 + Vite 7
- **UI & Design System**: Material-UI (MUI 6) + Sivara 60-30-10 Design System
- **Typography**: Poppins (Exclusive)
- **State & Data Fetching**: React Context + SWR
- **Routing**: React Router DOM 7
- **Icons**: Tabler Icons React

---

## 💻 Menjalankan Proyek (Development)

Untuk menjalankan server development lokal:

```bash
# Install dependensi
npm install

# Jalankan dev server
npm start
# atau
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) pada peramban Anda.

### ⚡ 1-Click Fast Dev Login
Pada halaman `/login` di environment development (`localhost`), tersedia tombol cepat **Mode Dev Fast Login** untuk langsung masuk sebagai:
- **Guru**: `guru@sivara.sch.id` (Aditya Pratama, S.Pd.)
- **Siswa**: `siswa@sivara.sch.id` (Budi Santoso - 7A)
- **Kepala Sekolah**: `kepsek@sivara.sch.id` (Dr. H. Mulyadi, M.Pd.)
- **Admin**: `admin@sivara.sch.id` (Super Admin Lembaga)

Anda juga dapat mengganti role aktif langsung melalui dropdown avatar profil di pojok kanan atas.

---

## 📁 Struktur Direktori

```
src/
├── views/                  # Halaman aplikasi berdasarkan peran
│   ├── teacher/            # Portal Guru (Dashboard, Kelas, Presensi, Tugas, Materi, Ujian)
│   ├── student/            # Portal Siswa (Dashboard, Jadwal, Tugas, Materi, Ujian, Nilai)
│   ├── principal/          # Portal Kepala Sekolah (Dashboard, Supervisi Guru, Monitoring, Laporan)
│   ├── admin/              # Portal Admin (Dashboard, Manajemen Pengguna, Akademik, Pengaturan)
│   ├── profile/            # Halaman Profil Pengguna Adaptif
│   └── pages/              # Autentikasi (Login & Register)
├── ui-component/           # Komponen UI Reusable (Cards, Modals, Form Suite, Illustrations)
├── layout/                 # Layout Shells (MainLayout, Dynamic Role Menu, Header)
├── menu-items/             # Definisi Navigasi Sidebar per Role
├── contexts/               # AuthContext (Role State) & ConfigContext
├── routes/                 # Routing Modular & RoleHomeDispatcher
└── themes/                 # Sivara Design System & Component Overrides
```

---

## 📖 Dokumentasi Desain & Standar Kode

- **Desain & Warna**: Baca [`DESIGN.md`](./DESIGN.md) untuk pedoman warna 60-30-10, typography Poppins, and standard modal/tabel.
- **Pedoman Rekayasa & Standar Kode**: Baca [`SKILL.md`](./SKILL.md) untuk panduan arsitektur frontend, conventions, and checklist kualitas UI/UX.

---

## 📦 Build Produksi

```bash
npm run build
```
Hasil build teroptimasi akan tersimpan di dalam folder `dist/`.
