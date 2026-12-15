# SIVARA LMS — Mobile App Specification (Student Portal)
## React Native + Expo — Master Blueprint

> **Status**: ✅ **Siap dikembangkan untuk Fase 1** (semua kontrak diverifikasi terhadap kode per 2026-10-28).
> **Platform**: iOS & Android via React Native + **Expo SDK 57** (preview: Expo Go di iPhone fisik, host Windows).
> **Scope**: Portal Siswa saja (`/student/*` di web).
> **Paritas**: 1:1 dengan web student portal, **kecuali** bug web yang didaftar di `modules-spec.md` §9 (label **[FIX]**).
> **Backend**: `sivara-backend` NestJS multi-tenant (port 3001, prefix `/api`).

---

## 1. Sumber Kebenaran

| Hal | Sumber | Bukan sumber |
| :--- | :--- | :--- |
| Data, endpoint, enum | `sivara-backend/src/**` (controller, DTO, service) | asumsi, dokumen lama |
| Tampilan & perilaku | `sivara-frontend/src/views/student/**`, `src/themes/**` | mockup bebas |
| Versi & API library mobile | dokumentasi resmi Expo (tautan di `architecture-and-skills.md` §10) | ingatan / blog lama |

Jika kode berubah, perbarui dokumen ini — jangan biarkan dokumen dan kode berbeda.

---

## 2. Isi Dokumen (urutan baca)

| # | File | Isi |
| :--- | :--- | :--- |
| 1 | [`architecture-and-skills.md`](./architecture-and-skills.md) | Versi (SDK 57), setup Windows + Expo Go, struktur folder, navigasi, HTTP client (aturan 401!), data layer, zona waktu, SOP & roadmap sprint |
| 2 | [`api-contracts.md`](./api-contracts.md) | Kontrak **aktual** setiap endpoint yang dipakai, dengan rujukan `file:line` |
| 3 | [`modules-spec.md`](./modules-spec.md) | Perilaku & data mapping per layar, label teks web, daftar bug web yang tidak boleh disalin |
| 4 | [`design.md`](./design.md) | Token warna/tipografi/radius/shadow terverifikasi + aturan konversi MUI → RN + ilustrasi mapel |
| 5 | [`mock-data.md`](./mock-data.md) | Mock JSON berbentuk identik dengan respons backend |
| 6 | [`native-features.md`](./native-features.md) | Kamera, QR, offline, file, YouTube, biometrik, push — dengan status Expo Go & fase |
| 7 | [`backend-requirements-mobile.md`](./backend-requirements-mobile.md) | **Referensi untuk tim backend**: endpoint baru/perubahan (BE-01…BE-12) + perbaikan keamanan |

---

## 3. Keputusan Utama

1. **Expo SDK 57**, bukan 58 — Expo Go SDK 58 belum tersedia di store (per changelog 15 Okt 2026). Upgrade begitu tersedia.
2. **Tenant**: Fase 1 memakai **kode sekolah (slug)** yang diketik atau di-scan dari QR, divalidasi dengan `GET /school/public` (sudah ada). Pencarian nama sekolah menunggu **BE-07**.
3. **Base URL**: dev `http://<IP-LAN>:3001/api` + header `X-Tenant-Context`; produksi `https://<slug>.sivara.id/api` (Nginx saat ini). **Jangan** `api.sivara.id` sebelum BE-01.
4. **Login**: email + password (backend `@IsEmail`). NIS menunggu **BE-06**.
5. **Bottom sheet** memakai `formSheet` native Expo Router; styling `StyleSheet` + token (tanpa NativeWind).
6. **Bug web tidak disalin** — mobile memakai field yang benar (mis. `grade` bukan `score`, `PATCH` untuk ubah pengumpulan, jam WITA).
7. **Fitur native yang butuh development build** (Face ID, push) dipindah ke F2/F3; F1 sepenuhnya berjalan di Expo Go.

---

## 4. Fase

| Fase | Isi | Prasyarat |
| :--- | :--- | :--- |
| **F1** | Semua layar paritas (Beranda, Jadwal, Tugas, Materi, Ujian, Nilai) + kode sekolah/QR + login email + kamera/dokumen + offline + profil dasar | Backend saat ini. Disarankan BE-02 & BE-05 dikerjakan paralel. |
| **F2** | Login NIS, cari nama sekolah, Face ID/sidik jari | BE-06, BE-07, (BE-09), development build |
| **F3** | Push notification | BE-08, development build, Apple Developer account |

---

## 5. Perubahan dari Versi Spec Sebelumnya (2026-10-27)

| Area | Sebelumnya | Sekarang (sesuai kode) |
| :--- | :--- | :--- |
| Tenant discovery | `GET /tenants/public-list`, `GET /tenants/lookup/:slug` | Tidak ada → `GET /school/public` + kode/QR; daftar publik = BE-07 |
| Login | NIS atau email | Email saja (BE-06 untuk NIS); respons flat, `expires_in` 28800 |
| Masa token | access 24 jam / refresh 30 hari | access 8 jam / refresh 7 hari, tanpa rotasi |
| Envelope | selalu `response.data.data` | login/refresh flat; lainnya `data` |
| `/auth/me` | `studentProfile.studentNumber/className` | tidak ada; NIS = `IDNumber`, kelas dari dashboard |
| `my-assignments` | berisi `submission`, `subject`, `teacher` | hanya `course{id,name}`; gabung dengan `my-submissions` |
| `my-submissions` | `score`, `fileName`, `gradedAt`, `maxScore` | `grade`, `submissionDate`, tanpa field lain (BE-02) |
| Kumpul ulang | POST ulang | **PATCH** `/assignment-submissions/:id` |
| Materi | flat `file_type/file_url/embed_url/progress`, scoping server | `materialDetails[]` (`pdf/youtube/external_link`), scoping di client (BE-04) |
| Ujian list | `display_status: AVAILABLE`, `duration`, `total_questions` | lowercase `upcoming/active/ongoing/…`, `duration_minutes`, `questions{total,…}` |
| Soal | `question_text`, `options[{key:'A'}]`, `remaining_seconds` | `text`, `type` (`multiple_choice`/`essay`), `options[{id:'a'}]` atau string[], timer dari `started_at` |
| Draft sync | map semua jawaban tiap 5–10 dtk | per soal saat berubah + retry 20 dtk |
| Submit ujian | mengembalikan `final_score` | hanya `message` (nilai async) |
| Timer | merah < 5 menit | oranye ≤ 5 menit, merah ≤ 1 menit, auto-submit + jitter |
| Palet soal | ungu = dijawab | hijau = dijawab, oranye = ragu, ungu = soal aktif |
| Tipografi | tabel h2 22px/700 dst. | tabel override aktual per komponen (`design.md` §3.3) |
| Gradient mapel | 7 mapping (sebagian salah) | 9 aturan sesuai `SubjectIllustrations.jsx` |
| Bottom sheet | `@gorhom/bottom-sheet` | Expo Router `formSheet` |
| Push token | `POST /users/push-token` | tidak ada → BE-08 |
| Contoh data | semester Genap pada Oktober | 2026/2027 Semester Ganjil |
