---
name: ui-adjustment
description: Standard operating procedure & design principles for Sivara LMS UI/UX adjustments. Use when revising, redesigning, or refining front-end interfaces to eliminate AI slop, optimize layout balance (2-column workbench, sticky sidebars, clean button-only headers), eliminate double headers, and implement clean Indonesian LMS UX patterns.
---

# UI Adjustment — Sivara LMS Senior UI/UX Design System & Anti-Slop Guide

> **Purpose**: Standar baku revisi, perbaikan, dan transformasi antarmuka (UI/UX) pada Sivara LMS. Disusun langsung dari hasil iterasi nyata dan preferensi pengguna untuk mencegah pola berulang "AI Slop" (layout berantakan, double header, teks berlebihan, dan padding sempit).
> **Target Audience**: Guru, Siswa, Kepala Sekolah, dan Administrator SMP di Indonesia.
> **Tech Stack**: React 19 + Material UI v6 + Vite + Tabler Icons.

---

## 1. Golden Rules & Core Principles (Prinsip Utama UI/UX)

### Rule 1: Zero Double-Header (Larangan Header Bertumpuk)
* **Anti-Pattern**: Meletakkan header card di atas, lalu tepat di bawahnya di kolom utama meletakkan card kedua dengan judul dan tombol aksi serupa (misal: header halaman di atas, lalu di bawah ada card *"Daftar Butir Pertanyaan"*).
* **Solusi Baku**:
  * Satukan seluruh kontrol aksi pada satu baris **Command Action Bar** di atas.
  * Hapus card header kedua. Kolom kerja utama (Primary Canvas) **harus langsung dimulai dari konten inti / item #1** tanpa jeda kartu pengantar.

### Rule 2: Clean Header — Pure Action Toolbar (Fokus ke Tombol Saja)
* **Anti-Pattern**: Membebani header atas dengan paragraf petunjuk panjang, 5 kotak metrik besar, atau baris metadata tebal yang mendorong lembar kerja ke bawah lipatan layar (*below the fold*).
* **Solusi Baku**:
  * Buat header atas ramping (*compact*): **Full tombol berjejer rapi**.
  * **Sisi Kiri**: Tombol aksi pembuatan konten / perkakas (misal: `+ Pilihan Ganda`, `+ Soal Esai`, `Bank Soal`, `Import CSV`, dan badge hitungan).
  * **Sisi Kanan**: Tombol aksi finalisasi (misal: `Batal`, `Simpan Draf`, `Terbitkan Sekarang`).

### Rule 3: Visual Balance — Informasi & Pengaturan di Sticky Sidebar Kanan
* **Anti-Pattern**: Menyebarkan informasi dasar (Mata Pelajaran, Tanggal, Jam, KKM, Kelas) ke dalam tab terpisah atau banner teks di tengah area kerja.
* **Solusi Baku**:
  * Pindahkan seluruh informasi jadwal & konfigurasi ke **kolom kanan (Sticky Sidebar)**, ditaruh di section teratas sebelum ringkasan nilai/bobot.
  * Sediakan tombol penuh **"Ubah Info & Jadwal"** di kartu tersebut yang memicu popup wizard, sehingga lembar kerja sebelah kiri bebas 100% dari form pengaturan yang mendistraksi.

### Rule 4: Layout Workbench 2-Kolom (Standard Senior UI/UX)
Gunakan layout 2-kolom responsif untuk halaman penyusunan / authoring / detail kompleks:
* **Kolom Kiri (~70% — Primary Canvas)**:
  * Fokus 100% pada penulisan atau pengisian data.
  * Padding kartu lega (`p: { xs: 2.5, sm: 3 }` / 20–24px).
  * Opsi pilihan (A–D) dengan kontur jelas, sorotan lembut (*tint*) dan badge `Kunci` saat opsi terpilih.
  * Tombol duplikasi (`IconCopy`) pada tiap butir item untuk mempercepat pembuatan.
  * Bar tambah cepat (*quick-add bar*) di bagian bawah agar tidak perlu scroll ke atas.
* **Kolom Kanan (~30% — Sticky Sidebar, 340px–360px)**:
  * `position: { lg: 'sticky' }, top: { lg: 24 }` — tetap terlihat saat pengguna scroll puluhan item ke bawah.
  * **Card 1: Informasi & Jadwal**: Info mapel, tanggal, 24H time, KKM, rombel target + tombol *"Ubah Info & Jadwal"*.
  * **Card 2: Ringkasan Nilai & Akumulasi Bobot**: Progress bar gauge (target: 100 Poin) dengan warna dinamis (sukses jika 100, amber jika kurang, merah jika lebih) + tombol satu-klik *"Bagi Rata (100)"*.
  * **Card 3: Navigasi Palet Nomor**: Grid 5-kolom nomor 1..N dengan fitur klik untuk *smooth-scroll* ke `#item-card-{id}` beserta animasi sorotan sesaat (*pulse highlight*).

### Rule 5: Modal Wizard Progresif (Anti-Form Tab Menumpuk)
* **Anti-Pattern**: Menaruh form jadwal, kalender, input jam, dan checkbox kelas ke dalam Tab 0 di dalam workbench editor.
* **Solusi Baku**:
  * Gunakan Modal Wizard 3-langkah terpisah:
    * **Step 1**: Informasi & Kriteria Penilaian (Preset kartu pilihan: UH, UTS, UAS, Simulasi; Judul; KKM; Petunjuk).
    * **Step 2**: Jadwal & Waktu Pelaksanaan (Kalender visual, pemilih jam 24H interaktif, pill durasi menit dengan steppers +/- tanpa browser spinner).
    * **Step 3**: Rombel & Kelas Target (Mode kelas aktif vs seluruh rombel paralel).
  * Modal yang sama dapat dipanggil kembali dalam mode edit dengan mengoper `initialData`.

### Rule 6: Lokalisasi Ramah Pengguna Indonesia (Indonesian-Friendly UX)
* **Waktu**: Selalu gunakan format 24 Jam (misal: `08:00 - 09:30 WITA`), **DILARANG** menggunakan format 12 jam AM/PM.
* **Durasi**: Pilihan durasi praktis sekolah (hingga 90 menit), tombol +/- steppers 5 menit tanpa tombol panah bawaan browser (`[^v]`).
* **Mikrokopi**: Bahasa Indonesia natural & jelas (misal: *"Ubah Info & Jadwal"*, *"Bagi Rata (100)"*, *"Kunci Jawaban"*, *"Standar KKM"*).

---

## 2. Checklist Cepat Sebelum Hand-Off (Anti-Slop Checklist)

Setiap kali melakukan revisi antarmuka UI/UX, pastikan:
- [ ] **Tidak ada Double Header**: Tidak ada card judul kedua di bawah action toolbar.
- [ ] **Header Bersih**: Header atas berfokus pada tombol aksi yang berjejer rapi.
- [ ] **Informasi Seimbang**: Info jadwal & mapel berada di section sidebar kanan, bukan menumpuk di atas.
- [ ] **Tombol Edit Tersedia**: Ada tombol *"Ubah Info & Jadwal"* yang membuka modal wizard secara mulus.
- [ ] **Padding Lega**: Padding kartu tidak sempit (minimal `p: 2.5` atau 20px).
- [ ] **24-Hour Time**: Waktu ditampilkan dan diinput dalam format 24 jam.
- [ ] **Zero ESLint Errors**: `npx eslint <modified_files>` menghasilkan 0 error dan 0 warning.
- [ ] **Prettier Formatted**: Kode terformat rapi.
- [ ] **aislop Verified**: `npx -y aislop scan --changes --json` tidak menemukan confirmed defects.
