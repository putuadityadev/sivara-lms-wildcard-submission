# SIVARA LMS — Mobile App Modules Specification (Student)
## Perilaku, Data Mapping, dan Paritas 1:1 dengan Web Student Portal

> **Sumber kebenaran UI**: `sivara-frontend/src/views/student/**` + `src/routes/MainRoutes.jsx:207-218`.
> **Sumber kebenaran data**: [`api-contracts.md`](./api-contracts.md).
> **Label**: setiap fitur ditandai **[PARITY]** (meniru web), **[FIX]** (meniru web tetapi memperbaiki bug web — lihat §9), atau **[NEW]** (tidak ada di web, khusus mobile).
> **Fase**: F1 = bisa dibangun dengan backend sekarang; F2/F3 = butuh item `BE-xx` di [`backend-requirements-mobile.md`](./backend-requirements-mobile.md).

---

## 0. Shell Aplikasi & Navigasi

### 0.1. Peta Rute (Web → Mobile)

| Web route (`MainRoutes.jsx`) | Mobile (Expo Router) | Tipe |
| :--- | :--- | :--- |
| `/student/dashboard` | `app/(app)/(tabs)/index.tsx` | Tab 1 **Beranda** |
| `/student/classes` | `app/(app)/(tabs)/classes.tsx` | Tab 2 **Jadwal** |
| `/student/assignments` | `app/(app)/(tabs)/assignments.tsx` | Tab 3 **Tugas** |
| `/student/materials` | `app/(app)/(tabs)/materials.tsx` | Tab 4 **Materi** |
| `/student/exams` | `app/(app)/(tabs)/exams.tsx` | Tab 5 **Ujian** |
| `/student/exams/:examId` | `app/(app)/exam/[examId].tsx` | Stack, full screen, tanpa header/tab |
| `/student/grades` | `app/(app)/grades.tsx` | Stack (dibuka dari Menu Cepat) |
| — | `app/(app)/profile.tsx` | Stack **[NEW]** (dibuka dari menu avatar) |
| Modal detail (Dialog MUI) | `app/(app)/class/[id].tsx`, `assignment/[id].tsx`, `material/[id].tsx`, `weekly-schedule.tsx` | Stack `presentation: 'formSheet'` |

### 0.2. Header [PARITY] — `components/StudentMobileHeader.jsx`
- Kiri: logo (`ui-component/Logo`). Kanan: avatar 36×36, `primary.main`, inisial `fullName[0]` uppercase, bayangan `0 2px 8px rgba(103,58,183,0.25)`.
- Tap avatar → menu berisi nama lengkap, subjudul `NIS: <nis> • <kelas>`, dan **"Keluar / Logout"** (warna `error.main`).
- Mobile: tambahkan item **"Profil & Pengaturan"** [NEW] di atas logout.
- Sumber data: `fullName` & NIS dari `/auth/me` (`IDNumber`); kelas dari `/dashboard/student.student.className` (lihat §9 bug B-01).
- Sticky, latar `rgba(255,255,255,0.95)` + blur, border bawah `grey.200`, padding `px 18 / py 12`.

### 0.3. Bottom Tab [PARITY] — `components/StudentBottomNav.jsx`
| Urutan | Label | Ikon outline / aktif (Tabler) |
| :--- | :--- | :--- |
| 1 | Beranda | `IconHome` / `IconHomeFilled` |
| 2 | Jadwal | `IconCalendarEvent` / `IconCalendarFilled` |
| 3 | Tugas | `IconClipboardList` / `IconClipboardListFilled` + **dot** |
| 4 | Materi | `IconBook` / `IconBookFilled` |
| 5 | Ujian | `IconFileCheck` / `IconFileCheckFilled` |

- Ikon 22px; aktif `#673ab7`, nonaktif `#94a3b8`. Label `0.68rem` (≈11px), aktif 600 `primary.main`, nonaktif 500 `grey.600`.
- Latar `rgba(255,255,255,0.94)` + blur, border atas `rgba(226,232,240,0.85)`, `paddingBottom = max(8, safeArea.bottom)`.
- Tekan: `scale(0.92)`.
- Dot tab Tugas **[FIX]**: web selalu menampilkan dot oranye 6px saat tab tidak aktif (`StudentBottomNav.jsx:132`). Mobile: tampilkan **hanya jika** jumlah tugas "Perlu Dikerjakan" > 0.
- Header & tab **disembunyikan** di runner ujian (web: `StudentMobileLayout.jsx:16, 44, 61`).

---

## 1. Modul 0 — Pilih Sekolah, Login, Sesi

### 1.1. Alur (F1)

```mermaid
flowchart TD
    A[Buka app] --> B{slug tersimpan?}
    B -- Tidak --> C[Layar Pilih Sekolah]
    C -->|Ketik kode sekolah| V[GET /school/public + X-Tenant-Context: slug]
    C -->|Scan QR| Q[Kamera QR] --> P[Parse slug] --> V
    V -- 200 --> S[Simpan slug + profil sekolah] --> L[Login bermerek]
    V -- 404/403 --> C
    B -- Ya --> T{refresh_token ada?}
    T -- Tidak --> L
    T -- Ya --> M[GET /auth/me]
    M -- 200 & role STUDENT --> H[Beranda]
    M -- 401 setelah refresh gagal --> L
    M -- Network error --> H2[Beranda dari cache + banner offline]
    L -->|POST /auth/login| R{role == STUDENT?}
    R -- Ya --> M
    R -- Tidak --> L2[Tolak: "Akun ini bukan akun siswa"]
    L -->|Ganti Sekolah| X[Hapus slug + token] --> C
```

### 1.2. Layar Pilih Sekolah [NEW] — `app/(auth)/school.tsx`
- Judul "Temukan Sekolah Kamu"; subjudul "Masukkan kode sekolah atau pindai QR dari sekolahmu."
- **Input kode sekolah** (F1): huruf kecil, `[a-z0-9-]`, `autoCapitalize="none"`, `autoCorrect={false}`. Tombol "Lanjutkan" → `GET /school/public` dengan header slug.
  - 200 → tampilkan kartu konfirmasi (logo, `schoolName`, `city, province`) + tombol "Ya, ini sekolah saya".
  - 404 → "Kode sekolah tidak ditemukan." 403 → "Sekolah ini sedang tidak aktif. Hubungi admin sekolah."
- **Tombol "Pindai QR Code"** (F1) → `app/(auth)/scan.tsx`.
- **Pencarian nama sekolah (autocomplete)** → **F2, butuh BE-07**. Jangan dibangun di F1.
- Mode build satu sekolah: jika `EXPO_PUBLIC_DEFAULT_TENANT_SLUG` diisi, layar ini dilewati.

### 1.3. Scan QR [NEW] — `app/(auth)/scan.tsx`
- `CameraView` + `barcodeScannerSettings={{ barcodeTypes: ['qr'] }}` + `onBarcodeScanned` (expo-camera, berjalan di Expo Go).
- Format QR yang diterima (parser menerima semua):
  1. `sivara://school?tenant=<slug>`
  2. `https://<slug>.sivara.id[/...]`
  3. slug polos `^[a-z0-9-]{2,63}$`
- Setelah deteksi pertama: matikan scanning (cegah callback ganda), `Haptics.notificationAsync(Success)`, lalu validasi seperti §1.2.
- Izin kamera ditolak → tampilkan penjelasan + tombol "Buka Pengaturan" (`Linking.openSettings()`), dan tetap sediakan input manual.
- Siapa yang mencetak QR? Belum ada fitur generator QR di web admin — sementara QR bisa dibuat manual berisi format (2). (Catatan untuk tim, bukan blocker.)

### 1.4. Login Bermerek [PARITY+NEW] — `app/(auth)/login.tsx`
- Header: logo sekolah (`logoUrl` di-resolve ke origin; fallback inisial), `schoolName`, tautan **"Ganti Sekolah"** (sembunyikan jika build satu sekolah).
- Field 1: **Email** (F1). Placeholder "Email akun siswa". `keyboardType="email-address"`, `autoCapitalize="none"`, `textContentType="username"`, `autoComplete="email"`.
  - Label "NIS atau Email" baru dipakai setelah **BE-06**.
- Field 2: Kata sandi + toggle tampil/sembunyi. `textContentType="password"`, `secureTextEntry`.
- Tombol "Masuk" (tinggi 48, `primary.main`, radius 10). Loading → `ActivityIndicator` putih, tombol disabled.
- Teks bantuan: "Lupa kata sandi? Hubungi wali kelas atau admin sekolah." (tidak ada endpoint reset password).
- Error: tampilkan `message` dari backend (sudah Bahasa Indonesia/Inggris — petakan `"Invalid email or password"` → "Email atau kata sandi salah.").
- Setelah login sukses: simpan token → `GET /auth/me` → cek `role === 'STUDENT'` → `GET /dashboard/student` (prefetch) → Beranda.

### 1.5. Penyimpanan Lokal

| Key | Storage | Isi |
| :--- | :--- | :--- |
| `sivara.tenant.slug` | `expo-secure-store` | slug aktif |
| `sivara.auth.access` | `expo-secure-store` | access token (8 jam) |
| `sivara.auth.refresh` | `expo-secure-store` | refresh token (7 hari, tanpa rotasi) |
| `sivara.tenant.profile` | AsyncStorage | JSON `GET /school/public` (non-rahasia, untuk render cepat) |
| `sivara.user` | AsyncStorage | JSON user ter-normalisasi (non-rahasia) |
| `sivara.exam.draft.<examId>` | AsyncStorage | jawaban + flag yang belum ter-ACK server |
| cache TanStack Query | AsyncStorage (persister) | data GET untuk offline |

- Key SecureStore hanya `[A-Za-z0-9._-]` (sesuai dokumentasi expo-secure-store).
- Di iOS, item Keychain **bisa bertahan setelah uninstall**. Saat first launch (flag AsyncStorage `sivara.installed` belum ada) → hapus semua key SecureStore milik app.
- **Logout**: `POST /auth/logout` (abaikan error) → hapus token, `sivara.user`, cache query, draft ujian. **Tidak** menghapus slug. "Ganti Sekolah" = logout + hapus slug & profil sekolah.

### 1.6. Refresh Token
- Access token kedaluwarsa → backend 401 → client memanggil `POST /auth/refresh` (sekali, dengan antrean request paralel — pola web `api/httpClient.js:121-247`).
- Refresh gagal/ditolak → hapus sesi → Login dengan pesan "Sesi Anda telah berakhir. Silakan login kembali."
- **Pengecualian 401 bisnis**: `POST /student-exams/:id/start` (token ujian salah) dan `GET /student-exams/:id/questions` (sesi ujian belum dimulai) mengembalikan 401 yang **bukan** masalah JWT. Lihat aturan di `architecture-and-skills.md` §5.

---

## 2. Modul 1 — Beranda [PARITY] — `views/student/dashboard/index.jsx`

**Data**: `GET /dashboard/student`. Pull-to-refresh [NEW].

1. **Sapaan**: `Hai, {firstName}! 👋` (`fullName.split(' ')[0]`), 1.35rem/700 `grey.900`. Subjudul `"{className} • NIS: {studentNumber} • {schoolName}"` (lewati segmen kosong / `"-"`), 0.82rem `grey.600`.
2. **Hero KBM aktif** (jika ada `activeClass`):
   - Status per item `todaySchedule` (`index.jsx:86-117`):
     `isLive` → `active`; `currentSession.status === 'COMPLETED'` → `attended`; jam sekarang ∈ [start,end] → `active`; jam sekarang > end → `attended`; selain itu `upcoming`. `activeClass` = item pertama berstatus `active`.
   - **[FIX]** "Jam sekarang" dihitung dalam zona `Asia/Makassar`, bukan zona HP (web memakai `new Date()` lokal — B-07).
   - Kartu `primary.main`, radius 20, padding 18, bayangan `0 8px 24px rgba(103,58,183,0.22)`, lingkaran dekoratif kanan bawah.
   - Chip "● Sedang Berlangsung", judul mapel (`subjectName`), topik, `"{start} - {end} WITA"`, `"{room} • {teacherName}"`, tombol putih **"Lihat Kelas →"** → navigasi ke tab Jadwal (web: `navigate('/student/classes')`).
3. **Empty state** (tidak ada kelas aktif): kartu dashed `1.5px #cdd5df`, latar `grey.50`, ilustrasi, judul **"Tidak Ada Sesi KBM Sedang Berlangsung"**, deskripsi sesuai web (`index.jsx:319-325`).
4. **Menu Cepat 2×2** (`index.jsx:129-155`):

| Label | Deskripsi | Badge | Tujuan |
| :--- | :--- | :--- | :--- |
| Jadwal KBM | `{todaySchedule.length} Sesi Hari Ini` | – | Tab Jadwal |
| Tugas Saya | `{stats.pendingAssignments} Perlu Dikerjakan` | `"{n} Tugas"` jika n > 0 | Tab Tugas |
| Materi Belajar | `Bahan Ajar & Video` | – | Tab Materi |
| Nilai & Rapor | `Rata-rata: {averageScore}` atau `Belum Ada Nilai` jika null | – | `grades` |

   Ilustrasi: `AttendanceIllustration`, `TaskIllustration`, `BookIllustration`, `GradeIllustration` (`ui-component/illustrations/MetricIllustrations.jsx`) → port ke `react-native-svg`.
5. **Jadwal Hari Ini ({Nama Hari})** + tombol teks "Lihat Semua →" (tab Jadwal). Daftar `ClassScheduleCard` (§3.3). Tap → sheet detail kelas (§3.4).
6. Loading: spinner tengah. Error: banner peringatan dengan `message`.

---

## 3. Modul 2 — Jadwal [PARITY] — `views/student/classes/index.jsx`

**Data**: `GET /courses/my-courses` → `mapCoursesToSchedulesByDay` (`views/student/utils/scheduleUtils.js:58-157`).

### 3.1. Header
- Judul **"Jadwal Belajar"**; subjudul `"{className} • {academicYearLabel}"`.
- **[FIX]** `academicYearLabel` = `"{academic_year.year} (Semester {semester === 1 ? 'Ganjil' : 'Genap'})"`. (Web menulis `"(1)"` dan fallback hardcode `"Semester Genap 2025/2026"` — B-04.)
- Tombol outline **"Jadwal Lengkap"** (ikon kalender) → sheet Jadwal Mingguan (§3.5).

### 3.2. Pemilih Hari (`components/DaySelectorPills.jsx`)
- 6 pil **Senin–Sabtu** minggu berjalan (Minggu → minggu yang baru lewat; `scheduleUtils.js:7-51`). Lebar 58, radius 16, border 1.5.
- Isi: singkatan uppercase (`Sen Sel Rab Kam Jum Sab`) + tanggal 2 digit + dot 5px.
- Dot: aktif → putih; hari ini → `orange.main`; punya jadwal → `success.main`; selain itu transparan.
- Aktif: latar `primary.main`, teks putih, `translateY(-2)`, bayangan ungu. Hari ini (tidak aktif): border `primary.light`, teks `primary.main`.
- Default terpilih: hari ini jika Senin–Sabtu, selain itu Senin. Haptic ringan saat ganti hari [NEW].
- Kanan atas: `"{Hari}, {dd} {MMM yyyy}"` (locale `id-ID`).

### 3.3. Daftar & Kartu Jadwal (`components/ClassScheduleCard.jsx`)
- Judul `"Jadwal Hari {Hari}"` + chip "Hari Ini" (oranye) bila hari ini; kanan `"{n} Mata Pelajaran"`.
- Item per `schedules[]` aktif (`isActive !== false`), urut `startTime`.
- Status item: hanya untuk hari ini — jam ∈ [start,end] → `active`, > end → `attended`, selain itu `upcoming` (**[FIX]** jam WITA).
- **Bentrok**: dua item di hari yang sama dengan `a.start < b.end && b.start < a.end` → `hasConflict`, `conflictWith: [subject…]` (`scheduleUtils.js:139-154`).
- Kartu: banner ilustrasi mapel tinggi 72 (`getSubjectIllustration`, lihat `design.md` §6) + pill status di banner:
  - `Jadwal Bentrok` (merah, prioritas tertinggi), `● Sedang Berlangsung` (`#c2410c`), `✓ Selesai KBM` (`#15803d`), `Jadwal Nanti` (`grey.800`).
  - Body: nama mapel, `"{start} - {end} WITA"`, ruang, guru.
- Field: `subject = course.subject.name ?? course.name`; `room = schedule.room ?? course.room ?? course.class.name`; `teacher = course.teacher.fullName ?? 'Guru Pengampu'`; `topic = course.description ?? 'KBM Tatap Muka Kurikulum Merdeka'`.
- Empty state: ilustrasi + **"Tidak Ada Jadwal KBM"** + "Hari ini bebas kelas tatap muka reguler. Siswa dapat menggunakan waktu untuk belajar mandiri atau ekstrakurikuler."

### 3.4. Sheet Detail Kelas (`components/ClassDetailModal.jsx`)
- Banner ilustrasi 110px + grabber + tombol tutup + chip status.
- Judul mapel (1.25rem/700), subjudul `"{className} • KBM Tatap Muka"`.
- Bila bentrok: alert merah **"Jadwal Bertabrakan (Konflik Jam KBM)"** + daftar mapel bentrok.
- Kartu "MATERI / TOPIK PELAJARAN" (latar `primary.light`, border kiri 4px `primary.main`).
- Grid 2 kolom: **Waktu KBM** (`timeSlot`), **Ruang Kelas** (`room`).
- Kartu guru: avatar inisial 42px + nama + "Guru Pengampu Mata Pelajaran".
- "Aktivitas & Modul Kelas":
  - **Modul & Bahan Ajar PDF** → tab Materi. **[FIX]** kirim param `subjectId` agar tab Materi langsung terfilter mapel tersebut (web tidak memfilter).
  - **Tugas & Lembar Kerja Siswa** → tab Tugas. **[FIX]** kirim `query = subject` agar pencarian terisi.
  - "Tanya Guru Pengampu" **TIDAK dibangun** — di web tidak punya aksi (`ClassDetailModal.jsx:385-426`) dan tidak ada backend pesan.

### 3.5. Sheet Jadwal Mingguan (`components/WeeklyScheduleModal.jsx`)
- Daftar vertikal Senin–Sabtu, tiap hari menampilkan item jadwal (mapel, jam, ruang); judul memuat kelas & tahun ajaran.

---

## 4. Modul 3 — Tugas [PARITY/FIX] — `views/student/assignments/index.jsx`

**Data**: `GET /assignments/my-assignments` + `GET /assignment-submissions/my-submissions` (paralel), gabungkan per `assignment.id`.

### 4.1. Mapping (benar, sesuai DTO)
```ts
type UiAssignmentStatus = 'pending' | 'submitted' | 'graded';
const sub = subs.find(s => s.assignment.id === a.id);
const isGraded    = !!sub && (sub.status === 'graded' || sub.grade != null);
const isSubmitted = !!sub && !isGraded && sub.status !== 'not_submitted';
const status: UiAssignmentStatus = isGraded ? 'graded' : isSubmitted ? 'submitted' : 'pending';

const due = new Date(a.dueDate);
const isUrgent   = status === 'pending' && due.getTime() - Date.now() < 3 * 86_400_000;   // web: < 3 hari
const lateLimit  = due.getTime() + 7 * 86_400_000;
const isClosed   = Date.now() > lateLimit;                                               // ISS-019

ui = {
  id: a.id, title: a.title,
  subject: a.course?.name ?? 'Mata Pelajaran',        // BE-03 → a.course.subject.name
  teacher: 'Guru Pengampu',                            // BE-03 → a.course.teacher.fullName
  dueDate: a.dueDate, maxScore: a.maxScore ?? 100,
  description: a.description, instructions: a.instructions ?? a.description,
  submissionType: a.submissionType,
  submissionId: sub?.id ?? null,
  score: sub?.grade ?? null,                            // [FIX] web membaca `score`/`points` yang tidak ada
  feedback: sub?.feedback ?? null,
  submittedAt: sub?.submissionDate ?? null,
  isLate: sub?.status === 'late',
  file: sub?.filePath ? { name: decodeURIComponent(sub.filePath.split('/').pop()!), submissionId: sub.id } : null,
  note: sub?.submissionText ?? '',
  externalLink: sub?.externalLink ?? null,
  status, isUrgent, isClosed,
};
```

### 4.2. Layar Daftar
- Judul **"Tugas & Penugasan"**, subjudul `"{className} • Penugasan Belajar"`.
- Chip kanan: `"{n} Perlu Dikerjakan"` (oranye) atau **"Semua Tuntas"** (hijau).
- Pencarian: placeholder **"Cari judul tugas, mapel, atau topik..."**, cocokkan `title`, `subject`, `teacher`, `description` (case-insensitive).
- Pil filter (scroll horizontal): `Semua ({n})`, `Perlu Dikerjakan ({n})`, `Terkirim ({n})`, `Dinilai ({n})`.
- Urutan [NEW, disarankan]: pending urut `dueDate ASC`, lalu submitted, lalu graded (web: urutan API).
- Empty state per filter.

### 4.3. Kartu Tugas (`components/AssignmentCard.jsx`)
- Ikon kiri 42×42 radius 12: urgent → jam oranye; submitted → `#f3e8ff/#7c3aed`; graded → award hijau; default → clipboard ungu.
- Baris 1: mapel (0.72rem `grey.500`) + **[FIX]** `"{maxScore} Poin"` (web menampilkan `undefined Poin` — B-02).
- Baris 2: judul (0.92rem/600, maks 2 baris).
- Baris 3 kiri:
  - urgent → **[FIX]** `"Tenggat: {relatif}"` dengan relatif = "Hari ini, HH:mm" / "Besok, HH:mm" / "{n} hari lagi" berdasarkan `dueDate` nyata dalam WITA (web hardcode "Besok, 23:59 WITA" — B-03).
  - submitted → "Sudah dikumpulkan" (+ " • Terlambat" bila `isLate` [FIX]).
  - graded → `"Selesai Dinilai ({score}/{maxScore})"`.
  - default → `"Tenggat: {d MMM yyyy}"`.
- Baris 3 kanan: chip `Nilai {score}` / `Terkirim` / chip urgent **[FIX]** berlabel relatif yang sama ("Hari ini"/"Besok"/"{n} hari") / chevron.
- Border urgent `rgba(255,107,53,0.4)`.

### 4.4. Sheet Detail Tugas (`components/AssignmentDetailModal.jsx`)
- Header: mapel, judul, info **"Batas Pengumpulan"** (`dueDate` format `id-ID`, WITA), poin.
- Segmented switch 2 tab (`AssignmentDetailModal.jsx:318-373`): **"Instruksi & Materi"** | **"Pengumpulan"** (+ ✓ bila submitted/graded). Tab aktif: latar putih, bayangan `0 2px 6px rgba(0,0,0,0.06)`, teks `primary.main` 700; nonaktif `grey.600` 500; 0.78rem. Default tab: Pengumpulan jika submitted/graded, selain itu Instruksi.
- **Tab Instruksi**: `instructions` (pertahankan baris baru). Lampiran guru **tidak ada** di API (BE-03) → jangan render bagian lampiran. Tombol bawah: "Kumpulkan Tugas Ini" / "Lihat Jawaban Terkumpul" / "Lihat Lembar Jawaban & Nilai".
- **Tab Pengumpulan**:
  - **Pending & belum ditutup**: area pilih berkas (**satu berkas**, ≤ 25 MB) dengan 3 sumber [NEW]: *Ambil Foto*, *Pilih dari Galeri*, *Pilih Dokumen* (lihat `native-features.md` §1). Textarea catatan. Jika `submissionType` `EXTERNAL_LINK`/`BOTH` → input tautan [FIX: web tidak menyediakan]. Tombol **"Kumpulkan Tugas Sekarang"** → `POST /assignment-submissions`.
  - **Submitted**: kartu berkas terkumpul (nama, tap → unduh via `GET /assignment-submissions/:id/download` lalu preview), catatan, waktu kumpul, label terlambat bila `late`. Tombol **"Ubah Pengumpulan"** hanya jika `!isClosed` → **[FIX]** `PATCH /assignment-submissions/{submissionId}` (web salah memakai POST — B-05).
  - **Graded**: kartu skor hijau `{score} / {maxScore}` + predikat (§7.2) + kartu kutipan feedback guru.
  - **Ditutup** (`isClosed` & pending): tombol disabled **"Waktu Pengumpulan Telah Ditutup"**.
- Validasi sebelum kirim: minimal satu dari berkas / catatan / tautan; ukuran ≤ 25 MB; ekstensi dalam whitelist (`api-contracts.md` §6.3).
- Upload: tampilkan progres; sukses → toast "Tugas berhasil dikumpulkan ke guru pengampu! 🎉" + haptic sukses + invalidasi query tugas & dashboard. Gagal → pesan dari backend.
- `400 "Submission already exists…"` → muat ulang data lalu tampilkan mode Submitted.

---

## 5. Modul 4 — Materi [PARITY/FIX] — `views/student/materials/index.jsx`

**Data**: `GET /courses/my-courses`, `GET /materials`, `GET /materials/progress/my` (paralel, toleran gagal sebagian seperti `Promise.allSettled` di web).

### 5.1. Scoping (sampai BE-04)
```ts
const subjectIds = new Set(courses.map(c => c.subject_id ?? c.subject?.id).filter(Boolean));
const courseIds  = new Set(courses.map(c => c.id));
const scoped = materials.filter(m =>
  m.is_active !== false &&
  ((m.course_id && courseIds.has(m.course_id)) ||
   (!m.course_id && subjectIds.has(m.subject_id)))
);
```
- **[FIX]** Lebih ketat dari web: materi ber-`course_id` milik course lain **tidak** ikut walaupun `subject_id` sama; heuristik teks "kelas 7/VII" di web (`index.jsx:120-147`) **tidak** dipakai (rapuh).
- Jika siswa tidak punya course aktif → daftar kosong + empty state (web menampilkan semua — B-08).

### 5.2. Mapping
- `details = materialDetails.filter(d => d.is_active !== false).sort(order_index)`; `primary = details[0]`.
- Tipe: ada `youtube` → **video** ("Video Belajar"); else ada `external_link` → **link** ("Tautan Ajar"); else ada `pdf` → **pdf** ("Dokumen PDF").
- `learningStatus = progressMap[m.id] ?? 'NOT_STARTED'` — **[FIX]** pakai data DB (web memakai localStorage saat render awal — B-06).
- `teacher = m.creator?.fullName ?? 'Guru Pengampu'`; `subject = m.subject?.name`; kode `m.subject?.code`.
- Ukuran: pdf → `(file_size/1024/1024).toFixed(1) MB` atau "Berkas Modul"; video → "Video YouTube"; link → "Tautan Eksternal".

### 5.3. Layar Daftar
- Header: judul + chip `"{selesai}/{total} Selesai"`.
- Pencarian judul/mapel/guru.
- Baris pil **mapel** (dari materi ter-scope; `Semua Mapel` + per mapel).
- Pil kategori: `Semua ({n})`, `Sedang Ditonton ({n})`, `Belum Selesai ({n})`, `Selesai ({n})`, `Video Belajar`, `E-Book / PDF`, `Tautan Ajar` (`index.jsx:509-517`).
  - `Belum Selesai` = status ≠ COMPLETED; `Sedang Ditonton` = IN_PROGRESS.
- Kartu (`components/MaterialCard.jsx`): ikon tipe, judul, mapel, guru, chip **"Selesai"** (COMPLETED) / **"Diputar"** (IN_PROGRESS).
- Param masuk `subjectId` (dari §3.4) → pil mapel langsung terpilih.

### 5.4. Sheet Detail Materi (`components/MaterialDetailModal.jsx`)
- Chip status: **"Selesai Dipelajari"** / **"Sedang Ditonton"** / **"Belum Ditonton"**.
- **Video YouTube**: pemutar in-app (`react-native-webview`, URL `https://www.youtube-nocookie.com/embed/{id}?rel=0&modestbranding=1&playsinline=1`). ID dari `youtube_video_id` atau regex web (`MaterialDetailModal.jsx:36-43`). Tombol cadangan **"Buka di YouTube"** (`Linking.openURL(youtube_url)`) bila embed gagal.
- **PDF**: tombol **"Unduh Dokumen"** → unduh dengan Bearer dari `file_url` (atau `/material-details/{id}/download`) ke cache, lalu buka viewer native (lihat `native-features.md` §6).
- **Tautan**: **"Buka Tautan"** → `expo-web-browser` `openBrowserAsync(external_url)`.
- Beberapa `materialDetails` → daftar item media (judul + aksi masing-masing).
- Membuka media apa pun saat status bukan COMPLETED → `POST /materials/:id/progress { status: 'IN_PROGRESS' }` (optimistic).
- Tombol utama: **"Tandai Telah Selesai Dipelajari"** / **"Batalkan Status Selesai"** → `PATCH /materials/:id/toggle-completion` (optimistic, rollback bila gagal, pakai `status` dari respons).

---

## 6. Modul 5 — Ujian CBT [PARITY] — `views/student/exams/index.jsx`, `StudentExamRunnerView.jsx`

### 6.1. State UI (wajib sama dengan `exams/examStatus.js:15-24`)
```ts
type ExamUiState = 'ongoing' | 'submitted' | 'available' | 'unavailable';
function getStudentExamState(e): ExamUiState {
  const d = (e.display_status ?? '').toLowerCase();
  const s = (e.session?.status ?? '').toLowerCase();
  if (d === 'ongoing' || s === 'ongoing') return 'ongoing';
  if (['late_submitted','needs_grading','completed','completed_hidden'].includes(d) || ['needs_grading','completed'].includes(s)) return 'submitted';
  if (['upcoming','expired'].includes(d)) return 'unavailable';
  return 'available';
}
```

### 6.2. Layar Daftar
- Judul + chip ringkas; pencarian (judul, mapel, deskripsi).
- Pil: `Semua ({n})`, `Tersedia ({n})`, `Sedang Berjalan ({n})`, `Selesai ({n})` (`index.jsx:282-285`).
- Empty: **"Belum Ada Ujian Terjadwal"** / **"Tidak Ada Ujian yang Cocok"** (saat filter/pencarian).
- Kartu (`components/ExamCard.jsx:45-176`):

| Kondisi | Chip status | Tombol | Aktif? |
| :--- | :--- | :--- | :--- |
| submitted & `needs_grading` | "Menunggu Koreksi Guru" (`#fff8e1/#b78103`) | "Sudah Dikumpulkan" | ✗ |
| submitted & `score_published` & ada `final_score` | `"Nilai: {final_score}"` (hijau) | "Sudah Dinilai" | ✗ |
| submitted lainnya | "Selesai" (`#e3f2fd/#1565c0`) | "Sudah Dikumpulkan" | ✗ |
| ongoing | "Sedang Berjalan" | "Lanjutkan Ujian" (`#f57c00`) | ✓ |
| `expired` | "Waktu Habis" | "Ujian Berakhir" | ✗ |
| `upcoming` | "Mendatang" (biru) | "Belum Dimulai" | ✗ |
| lainnya (`active`) | "Tersedia" (hijau) | "Mulai Kerjakan" (`primary.main`) | ✓ |

  Meta (`ExamCard.jsx:171-287`): mapel, `"{d MMM yyyy} • {HH:mm} - {HH:mm} WITA"`, `"{duration_minutes} mnt"`. (Jumlah soal `questions.total` tersedia di API bila ingin ditambahkan [NEW].)

### 6.3. Memulai (`index.jsx:103-160`)
- `submitted` → toast "Anda telah menyelesaikan dan mengumpulkan ujian ini."
- `ongoing` → langsung buka runner.
- `has_token` → **dialog token**: penjelasan *"Ujian {judul} memerlukan token otorisasi dari pengawas kelas untuk dapat dimulai."*, input uppercase (`autoCapitalize="characters"`, `autoCorrect={false}`), tombol **"Mulai Ujian"** (loading "Memverifikasi..."). Kosong → "Silakan masukkan token ujian yang diberikan guru." Kirim `trim().toUpperCase()` ke `POST /student-exams/:id/start`. Gagal → tampilkan `message` (fallback "Token ujian salah atau belum dibuka oleh pengawas.") + haptic error.
- Tanpa token → `POST /start` dengan `token: ''`; sukses → runner; gagal → toast + muat ulang list.

### 6.4. Runner Ujian — `app/(app)/exam/[examId].tsx`
- **Load**: `GET /student-exams/:id/questions`. Bila 401 "Sesi ujian belum dimulai…" → tampilkan form token di layar runner (web `StudentExamRunnerView.jsx:195-217`).
- **Pulihkan jawaban**: `student_answer`/`is_flagged` server, lalu timpa dengan draft lokal yang **belum ter-ACK** (`sivara.exam.draft.<examId>`).
- **Timer**: `remaining = duration_minutes*60 − floor((now − started_at)/1000)`; tick 1 detik; hitung ulang dari `started_at` saat app kembali ke foreground (jangan hanya decrement). Warna: normal `#673ab7`/`primary.light`; ≤ 300 dtk `#e65100`/`#fff3e0`; ≤ 60 dtk `#d32f2f`/`#ffebee` (`:445-446, 757-770`). Format `MM:SS`.
- **Waktu habis** → submit otomatis dengan jitter acak 0–3000 ms (`:236-242`).
- **Header runner**: judul ujian, timer, tombol palet nomor, indikator "Tersimpan HH:mm".
- **Soal**: chip tipe "PG"/"Esai", `"{weight} Poin"`, teks soal, gambar (`image_url`, tap untuk zoom [NEW]).
- **Opsi PG**: nilai jawaban = `opt.id` (objek) atau huruf `a,b,c…` sesuai indeks (string) — `:1026-1033`. Kartu opsi taktil; haptic ringan saat pilih [NEW].
- **Esai**: `TextInput` multiline; autosave debounce **1200 ms** (`:358-377`).
- **Ragu-ragu**: tombol toggle (aktif `#fff3e0/#e65100`, border `#ffb74d`) → `is_flagged`.
- **Autosave** (`:250-336`):
  - PG/flag: kirim segera `PATCH draft-sync {question_id, answer: String(ans ?? ''), is_flagged}`.
  - Satu request in-flight per soal; perubahan saat in-flight → tandai *dirty*.
  - Gagal → tetap *dirty*; `429` → backoff 5 detik.
  - Interval 20 detik: kirim ulang maks 2 soal *dirty*. Koneksi pulih (NetInfo) → maks 3 soal.
  - Simpan draft lokal setiap perubahan; hapus setelah submit sukses.
- **Palet soal** — sheet **"Navigasi Butir Soal"** (`StudentExamRunnerView.jsx:1235-1303`): legenda `Dijawab ({n})` / `Ragu ({n})` / `Belum ({n})`; grid 5 kolom. Warna (prioritas berurutan): soal aktif `primary.main` teks putih border `#512da8`; ragu `#fff3e0`/`#e65100` border `#ffb74d`; dijawab `#e8f5e9`/`#2e7d32` border `#a5d6a7`; belum `grey.100`/`grey.700` border `#e2e8f0`. "Dijawab" = jawaban tidak `undefined` dan tidak `''`. Tap → lompat & tutup sheet.
- Indikator simpan di bawah opsi: **"Tersimpan otomatis ke server ({HH:mm})"** (`:1018`).
- **Navigasi bawah**: **"Sebelumnya"** / **"Selanjutnya"**; tombol **"Kumpulkan Ujian"** (`:1166-1215`).
- **Dialog konfirmasi** (`:1362-1416`): judul **"Konfirmasi Pengumpulan Ujian"**; teks *"Anda telah menjawab **{x}** dari **{y}** butir soal."*; bila ada yang kosong → alert peringatan *"Masih ada **{y−x} butir soal** yang belum Anda jawab!"*; *"Apakah Anda yakin ingin menyelesaikan dan mengirimkan seluruh jawaban sekarang?"*; tombol **"Periksa Lagi"** dan **"Ya, Kumpulkan"** (success; loading "Mengirim...").
- **Submit**: `POST /submit { answers: [{question_id, answer, selected_option (bila string 1 karakter), is_flagged}] }` (`:392-406`); retry otomatis bila network error. `400 "Ujian sudah disubmit…"` → anggap sukses.
- **Layar selesai** (`:590-640`): ikon award, **"Ujian Selesai! 🎉"**, *"Jawaban Anda telah berhasil dikumpulkan dan tercatat di server Sivara LMS."*, kartu ringkasan (Mata Pelajaran, **Total Soal Dijawab** `"{x} dari {y} Butir"`). Baris "Nilai Otomatis (PG)" di web hanya muncul jika respons punya `final_score` — backend **tidak** mengirimnya (`api-contracts.md` §8.5), jadi baris ini tidak dibangun.
- **Guard keluar**: back gesture/tombol kembali → dialog konfirmasi (`usePreventRemove`/`beforeRemove`). Matikan auto-lock layar selama ujian [NEW] (`expo-keep-awake`).
- **Tidak ada** anti-cheat di web/backend (tidak ada endpoint pelanggaran) → jangan klaim fitur proctoring.

---

## 7. Modul 6 — Nilai & Capaian [PARITY/FIX] — `views/student/grades/index.jsx`

**Data**: `GET /assignment-submissions/my-submissions`, `GET /dashboard/student`, `GET /student-exams/with-status` (gagal → `[]`).

### 7.1. Penggabungan
```ts
const assignmentItems = subs
  .filter(s => s.grade != null)                                     // [FIX] web memfilter `score` → selalu kosong (B-09)
  .map(s => ({ type: 'ASSIGNMENT', typeLabel: 'Tugas', title: s.assignment.title,
               subject: s.assignment.course?.name ?? 'Mata Pelajaran',
               score: Number(s.grade), maxScore: maxScoreByAssignmentId[s.assignment.id] ?? 100,
               feedback: s.feedback, gradedAt: s.updatedAt }));
const examItems = exams
  .filter(e => e.session?.final_score != null && e.score_published) // [FIX] hormati score_published (B-10)
  .map(e => ({ type: 'EXAM', typeLabel: 'Ujian CBT', title: e.title, subject: e.subject?.name,
               score: Number(e.session.final_score), maxScore: 100,
               feedback: e.session.is_late_submission ? 'Dikumpulkan melewati batas reguler (late submission)' : null,
               gradedAt: e.session.submitted_at ?? e.date }));
items = [...assignmentItems, ...examItems].sort(byGradedAtDesc);
```
`maxScoreByAssignmentId` dari `GET /assignments/my-assignments` (cache query dari tab Tugas).

### 7.2. Tampilan
- Judul **"Nilai & Capaian Belajar"**, subjudul kelas.
- Kartu ringkasan: rata-rata (`round(avg*10)/10`; jika tidak ada item → `stats.averageScore` dashboard atau "-"), predikat, total dinilai, tertinggi, terendah.
- Predikat (`grades/index.jsx:42-47`): ≥ 88 **Sangat Baik (A)** success; ≥ 78 **Baik (B)** primary; ≥ 68 **Cukup (C)** warning; < 68 **Perlu Bimbingan (D)** error.
- Filter: `Semua` / `Tugas` / `Ujian CBT`.
- Kartu nilai: tipe, judul, mapel, `"{score} / {maxScore}"`, tanggal, feedback (kartu kutipan).
- Empty state ramah bila belum ada nilai.

---

## 8. Modul 7 — Profil & Pengaturan [NEW] — `app/(app)/profile.tsx`

- Kartu identitas: avatar inisial, `fullName`, `NIS: {IDNumber}`, kelas (dashboard), `schoolName`.
- Info: email, tanggal lahir (`studentProfile.dateOfBirth`, bila ada).
- Pengaturan: Masuk cepat dengan Face ID/Sidik Jari (**F2**, development build — `native-features.md` §3); Notifikasi (**F3**, BE-08).
- Info aplikasi: versi (`expo-constants`), kode sekolah aktif.
- Aksi: "Hapus Cache Data" (clear TanStack cache + draft yang sudah ter-ACK), "Ganti Sekolah", "Keluar".
- Tidak ada edit profil / ganti password (tidak ada endpoint untuk siswa).

---

## 9. Bug Web yang TIDAK Boleh Disalin (Mobile memperbaiki; web sebaiknya ikut diperbaiki)

| ID | Lokasi web | Masalah | Perilaku mobile |
| :--- | :--- | :--- | :--- |
| B-01 | `contexts/AuthContext.jsx:55` | `className` dari `studentProfile.class` yang tidak ada → header selalu "Siswa Sivara" | Ambil dari `/dashboard/student` |
| B-02 | `components/AssignmentCard.jsx:123` | `assignment.points` tidak pernah di-map → "undefined Poin" | `maxScore` |
| B-03 | `components/AssignmentCard.jsx:156, 222` | Tenggat urgent hardcode "Besok, 23:59 WITA"/"Besok" | Hitung relatif dari `dueDate` |
| B-04 | `classes/index.jsx:109-111` | Label semester menampilkan angka, fallback hardcode "Semester Genap 2025/2026" | `year` + Ganjil/Genap |
| B-05 | `assignments/index.jsx:173-200` | Ubah pengumpulan memakai POST → selalu 400 | `PATCH /assignment-submissions/:id` |
| B-06 | `materials/index.jsx:222` | Status awal dari localStorage, bukan DB | Pakai `progress/my` |
| B-07 | `dashboard/index.jsx:81-84`, `utils/scheduleUtils.js:77-80` | Status KBM memakai jam HP, bukan WITA | Jam `Asia/Makassar` |
| B-08 | `materials/index.jsx:146-147` | Tanpa course → semua materi tenant tampil | Kosong + empty state |
| B-09 | `grades/index.jsx:79-80` | Filter `s.score` (field tidak ada) → nilai tugas tidak pernah tampil | Pakai `grade` |
| B-10 | `grades/index.jsx:94-95` | Nilai ujian tampil walau `score_published = false` | Hormati `score_published` |
| B-11 | `components/ClassDetailModal.jsx:385-426` | Kartu "Tanya Guru Pengampu" tanpa aksi | Tidak dibangun |
| B-12 | `components/AssignmentCard.jsx:196`, `AssignmentDetailModal.jsx` | `assignment.score` tidak di-map (data ada di `grade`) | `score = sub.grade` |

---

## 10. Matriks Paritas & Fase

| Fitur | Label | Fase | Ketergantungan |
| :--- | :--- | :--- | :--- |
| Header, Bottom Tab, Beranda, Jadwal, Tugas, Materi, Ujian, Nilai | PARITY/FIX | F1 | – |
| Kode sekolah manual + QR + login email | NEW | F1 | `GET /school/public` (ada) |
| Kamera/galeri/dokumen untuk tugas | NEW | F1 | – |
| Pull-to-refresh, cache offline, banner offline, haptic | NEW | F1 | – |
| Profil & pengaturan dasar | NEW | F1 | – |
| Login dengan NIS | NEW | F2 | BE-06 |
| Cari nama sekolah | NEW | F2 | BE-07 |
| Face ID / sidik jari | NEW | F2 | Development build |
| Push notification | NEW | F3 | BE-08 + development build |
