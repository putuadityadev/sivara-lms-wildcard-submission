# SIVARA LMS — Backend Requirements untuk Mobile App Siswa
## Daftar Endpoint Baru, Perubahan Kontrak, dan Perbaikan Keamanan

> **Status dokumen**: Referensi kerja backend (belum diimplementasikan).
> **Diverifikasi terhadap kode**: `sivara-backend/src` dan `sivara-frontend/src` per 2026-10-28.
> **Aturan**: Semua yang **sudah ada** ditulis di [`api-contracts.md`](./api-contracts.md). File ini hanya berisi yang **belum ada / perlu diubah**. Kontrak di bawah adalah **usulan** — boleh disesuaikan saat implementasi, lalu pindahkan ke `api-contracts.md` setelah merge.

---

## 0. Ringkasan Prioritas

| ID | Item | Prioritas | Memblokir fitur mobile | Fase mobile |
| :--- | :--- | :--- | :--- | :--- |
| BE-01 | Resmikan resolusi tenant untuk klien native (header `X-Tenant-Context`) | **P0** | Semua request | Fase 1 (sudah bisa jalan di dev, perlu keputusan prod) |
| BE-02 | Lengkapi `AssignmentSubmissionResponseDto` (`score`, `gradedAt`, `fileName`, `submittedAt`, `assignment.maxScore`) | **P0** | Rekap nilai tugas, detail submisi | Fase 1 (ada workaround, lihat §2) |
| BE-03 | Lengkapi `AssignmentResponseDto` (`course.subject`, `course.teacher`) | P1 | Label mapel & guru di kartu tugas | Fase 1 (fallback ke `course.name`) |
| BE-04 | Endpoint materi yang sudah ter-scope untuk siswa | P1 | Keamanan & performa list materi | Fase 1 (ada workaround client-side) |
| BE-05 | Proteksi `GET /api/storage/*` untuk berkas non-publik | **P0 (keamanan)** | — | Independen |
| BE-06 | Login dengan NIS (selain email) | P1 | Form login "NIS atau Email" | Fase 2 |
| BE-07 | Public tenant directory (`GET /public/tenants?q=`) | P2 | Pencarian nama sekolah (autocomplete) | Fase 2 |
| BE-08 | Registrasi push token (`POST /users/me/push-tokens`, `DELETE ...`) + pengiriman notifikasi | P2 | Push notification | Fase 3 (butuh development build) |
| BE-09 | Rotasi & pencabutan refresh token (logout server-side) | P1 (keamanan) | Sesi aman jangka panjang | Fase 2 |
| BE-10 | Validasi enum di `POST /materials/:id/progress` + guard role STUDENT | P2 | — | Independen |
| BE-11 | `GET /student-exams/:id/questions` mengembalikan `server_time` / `remaining_seconds` | P2 | Timer ujian akurat walau jam HP salah | Fase 1 (ada workaround) |
| BE-12 | Samakan aturan batas keterlambatan 7 hari di `PATCH /assignment-submissions/:id` | P2 | Konsistensi kumpul ulang | Fase 1 (dijaga di client) |

---

## 1. BE-01 — Resolusi Tenant untuk Klien Native

### Kondisi aktual (terverifikasi)
- `TenantMiddleware` membaca header `x-tenant-context` **sebelum** melihat subdomain (`multi-tenant/middleware/tenant.middleware.ts:58-115`). Komentar kode menyebutnya *"Testing bypass via header"*.
- Slug tidak ditemukan → `404 Tenant not found`; status `INACTIVE`/`SUSPENDED`/`PENDING` → `403` (`:72-98`).
- **Jika header tidak dikirim dan host tanpa subdomain**, middleware **diam-diam fallback** ke `DEFAULT_TENANT_SLUG` atau `'spensixkita'` (`:143-151`). Ini berbahaya untuk klien multi-sekolah.
- Produksi: Nginx frontend **menimpa** `X-Tenant-Context` dengan subdomain `^([a-z0-9-]+)\.sivara\.id$` (`deployment-sivara/docker/nginx.conf:30-56`). Host lain → slug `sivara_central`.
- CORS: request tanpa header `Origin` (klien native) diizinkan (`main.ts:40-43`); `X-Tenant-Context` ada di `allowedHeaders` (`main.ts:86`).

### Keputusan yang dibutuhkan
1. **Base URL produksi mobile**. Opsi yang langsung kompatibel dengan infrastruktur sekarang: `https://<slug>.sivara.id/api` (Nginx yang meng-inject header). **Jangan** pakai `https://api.sivara.id/api` dengan Nginx saat ini — regex akan menghasilkan slug `api` → `404 Tenant not found`.
   - Alternatif: buat server block API khusus (mis. `api.sivara.id`) yang **meneruskan** header `X-Tenant-Context` dari klien (tidak menimpa) dan **menolak** request tanpa header.
2. **Hapus label "testing"** dan dokumentasikan header sebagai mekanisme resmi untuk klien native.
3. **Matikan fallback default tenant** untuk request ber-JWT, atau minimal untuk path selain health check. Usulan: jika tidak ada subdomain **dan** tidak ada header → `400 { message: 'Tenant context wajib diisi' }`.
4. ✅ Sudah ada: `JwtStrategy.validate` menolak token yang `tenantId`/`tenantSlug`-nya tidak cocok dengan tenant request (`auth/strategies/jwt.strategy.ts:102-136`), dan refresh juga memvalidasi (`auth.service.ts:141-150`). Tidak perlu perubahan — cukup tambahkan e2e test untuk skenario header sekolah B + token sekolah A.

### Acceptance criteria
- [ ] Request mobile dengan header slug valid → data tenant benar.
- [ ] Request tanpa header & tanpa subdomain → 400 (bukan data `spensixkita`).
- [ ] Token tenant A + header tenant B → 401.

---

## 2. BE-02 — Lengkapi Respons `GET /assignment-submissions/my-submissions`

### Kondisi aktual
`AssignmentSubmissionResponseDto` (`assignment/dto/assignment-submission-response.dto.ts:60-93`) hanya mengirim:
`id, assignment{id,title,dueDate,course{id,name}}, student{id,fullName,email,nis}, submissionDate, filePath, externalLink, submissionText, status, grade, feedback, remarks, createdAt, updatedAt`.

Yang **tidak** dikirim padahal ada di entity (`assignment-submission.entity.ts`): `score`, `fileName`, `gradedAt`, `submittedAt` (hanya alias `submissionDate`), serta `assignment.maxScore`.

**Dampak nyata di web saat ini (bug)**: halaman Nilai memfilter `s.score !== null` (`views/student/grades/index.jsx:79-80`) → **nilai tugas tidak pernah tampil** karena field `score` tidak ada. Kartu tugas memakai `matchSub.score ?? matchSub.grade` sehingga masih tampil.

### Usulan kontrak (additive, tidak breaking)
```jsonc
{
  "id": "uuid",
  "assignmentId": "uuid",                 // NEW
  "assignment": {
    "id": "uuid", "title": "string", "dueDate": "ISO",
    "maxScore": 100,                      // NEW
    "course": { "id": "uuid", "name": "string" }
  },
  "submissionDate": "ISO|null",           // tetap (kompatibilitas)
  "submittedAt": "ISO|null",              // NEW (alias jelas)
  "filePath": "string|null",
  "fileName": "string|null",              // NEW
  "externalLink": "string|null",
  "submissionText": "string|null",
  "status": "not_submitted|submitted|late|graded|returned|resubmitted",
  "grade": 92,                            // tetap
  "score": 92,                            // NEW (int, sama dengan entity.score)
  "gradedAt": "ISO|null",                 // NEW
  "feedback": "string|null",
  "remarks": "string|null",
  "createdAt": "ISO", "updatedAt": "ISO"
}
```
**Workaround mobile sampai BE-02 selesai**: pakai `grade` sebagai skor, `submissionDate ?? createdAt` sebagai waktu kumpul, `updatedAt` sebagai waktu dinilai, `filePath.split('/').pop()` sebagai nama berkas, `maxScore` dari `GET /assignments/my-assignments` (join by `assignment.id`).

---

## 3. BE-03 — Lengkapi `GET /assignments/my-assignments`

### Kondisi aktual
`AssignmentResponseDto` (`assignment/dto/assignment-response.dto.ts:122-171`) hanya mengisi `course: { id, name }`. Tidak ada `subject`, `teacher`, maupun lampiran guru.

### Usulan
```jsonc
"course": {
  "id": "uuid", "name": "Matematika 7A",
  "subject": { "id": "uuid", "name": "Matematika", "code": "MAT" },   // NEW
  "teacher": { "id": "uuid", "fullName": "Ni Made ..." }               // NEW
}
```
Opsional (fitur baru, belum ada di DB): `attachments: [{ id, title, file_url, file_type, file_size }]` untuk lampiran soal dari guru. Komponen web sudah menyiapkan render `assignment.attachments` (`AssignmentDetailModal.jsx:444-450`) tetapi tidak pernah ada datanya.

---

## 4. BE-04 — Materi yang Ter-scope untuk Siswa

### Kondisi aktual
- `GET /materials` mengembalikan **semua materi tenant** (filter opsional `subject_id`, `course_id`, `created_by`) tanpa memandang role (`material/material.controller.ts:68-106`).
- Web menyaring di client: ambil `my-courses`, lalu filter `subject_id ∈ mapel terdaftar` atau `course_id ∈ course terdaftar`, plus heuristik teks "kelas 7/VII" (`views/student/materials/index.jsx:92-148`).
- Siswa dapat melihat materi kelas lain lewat API langsung → kebocoran data & payload besar.

### Usulan
`GET /materials/my` (role STUDENT) → `MaterialResponseDto[]` yang sudah difilter server-side:
`course_id ∈ course aktif siswa` **atau** (`course_id IS NULL` **dan** `subject_id ∈ subject dari course aktif siswa`), hanya `is_active = true`. Opsional: sertakan `progress` per materi (`NOT_STARTED|IN_PROGRESS|COMPLETED`) agar tidak perlu call `progress/my` terpisah.

**Workaround mobile**: replikasi filter enrolled subject/course dari web (tanpa heuristik teks kelas — lihat `modules-spec.md` §5).

---

## 5. BE-05 — Proteksi `GET /api/storage/*` (Keamanan)

### Kondisi aktual
`StorageController.getFile` (`storage/storage.controller.ts:60`) **tidak memakai guard apa pun**. Upload submisi disimpan dengan key `uploads/<slug>/assignments/file-<timestamp>-<random>.<ext>` (`assignment-submission.controller.ts:86-95`) dan `filePath` di dev/non-CDN bernilai `/api/storage/<key>` (`storage/storage.service.ts:100`). Siapa pun yang mengetahui path dapat mengunduh berkas jawaban siswa tanpa login.

### Usulan
- Wajibkan JWT + kecocokan tenant untuk key di luar `school-assets/`, `*/branding/*`, `public/`.
- Atau kembalikan **presigned URL** berumur pendek (sudah ada helper `getSignedUrl` di `storage.service.ts`).
- Mobile tetap memakai endpoint ber-auth yang sudah ada: `GET /assignment-submissions/:id/download` dan `GET /material-details/:id/download`.

---

## 6. BE-06 — Login dengan NIS

### Kondisi aktual
`LoginDto.email` memakai `@IsEmail()` (`auth/dto/login.dto.ts:9`); `validateUser` mencari `findByEmail` (`auth/auth.service.ts:53`). NIS siswa tersimpan di `users.IDNumber` (dipakai `dashboard.service.ts:801`).

### Usulan (backward compatible)
```jsonc
POST /api/auth/login
{ "identifier": "2024001", "password": "..." }   // NEW: email ATAU IDNumber
{ "email": "siswa@x.id", "password": "..." }      // tetap didukung
```
- Jika `identifier` mengandung `@` → cari by email, selain itu cari by `IDNumber`.
- Pastikan `IDNumber` unik per tenant (error filter sudah menangani duplikat `id_number`, `common/filters/global-exception.filter.ts:80-86`).
- Rate limit login (mis. 5 percobaan/menit per identifier+IP).

---

## 7. BE-07 — Public Tenant Directory (Pencarian Sekolah)

### Kondisi aktual
Tidak ada endpoint publik daftar tenant. Yang ada: `console/tenants` (superadmin, `console/controllers/tenant-management.controller.ts:42`) dan `GET /school/public` (profil satu sekolah, butuh tenant context, `school-setting/school-setting.controller.ts:60-79`).

### Usulan
```http
GET /api/public/tenants?q=smpn+6&limit=20      (tanpa auth, tanpa tenant context, rate limited)
```
```jsonc
[
  { "slug": "spensixkita", "name": "SMP Negeri 6 ...", "city": "…", "province": "…", "logoUrl": "https://…|null" }
]
```
- Hanya tenant `ACTIVE`. **Jangan** kirim `id`, `databaseName`, `databaseHost`.
- `name/city/province/logoUrl` saat ini ada di **database tenant** (`school_settings`), bukan central → perlu denormalisasi ke tabel `tenants` atau cache.
- Middleware: tambahkan path ini ke daftar bypass tenant (seperti `/api/console`).

**Fase 1 tanpa BE-07**: siswa mengetik **kode sekolah (slug)** atau scan QR yang berisi slug; validasi memakai `GET /school/public` dengan header slug (sudah ada).

---

## 8. BE-08 — Push Notification

### Kondisi aktual
Tidak ada endpoint/kolom push token di modul `user` maupun modul lain.

### Usulan
```http
POST   /api/users/me/push-tokens   { "token": "ExponentPushToken[...]", "platform": "ios|android", "deviceId": "string" }
DELETE /api/users/me/push-tokens/:token
```
- Tabel tenant `user_push_tokens (id, user_id, token UNIQUE, platform, device_id, last_seen_at, created_at)`.
- Pengirim: Expo Push Service via BullMQ (queue sudah dipakai untuk grading ujian, `exam/exam-execution.service.ts:716`).
- Trigger yang datanya **sudah ada**: tugas baru dibuat, nilai tugas diberikan (`PATCH /assignment-submissions/:id/grade`), ujian dipublikasikan. Pengingat H-1 deadline butuh scheduler.
- **Jangan** mengirim token ujian lewat push (rahasia pengawas).
- Hapus token saat logout & saat Expo mengembalikan `DeviceNotRegistered`.

---

## 9. BE-09 — Rotasi & Pencabutan Refresh Token

### Kondisi aktual
- Access token 8 jam, refresh token 7 hari, **keduanya ditandatangani dengan secret & payload yang sama** (`auth/auth.service.ts:105-111`). Refresh token secara teknis bisa dipakai sebagai access token.
- `POST /auth/refresh` hanya mengembalikan `access_token` baru (tidak rotasi) (`auth.service.ts:177-181`).
- `POST /auth/logout` tidak mencabut apa pun (`auth.controller.ts:319-355`).

### Usulan
- Secret terpisah atau claim `typ: 'refresh'` yang ditolak oleh `JwtAuthGuard`.
- Simpan hash refresh token (per device) → rotasi setiap refresh, cabut saat logout.
- Respons refresh: `{ access_token, refresh_token, expires_in }`. Mobile sudah siap menyimpan `refresh_token` baru bila ada.
- Perbaiki `expires_in` pada `RefreshTokenResponseDto` (default `900`, padahal token 8 jam — `auth/dto/auth-response.dto.ts:74`).

---

## 10. BE-10 — Validasi Progress Materi

`POST /materials/:id/progress` menerima `@Body('status')` mentah tanpa validasi enum dan tanpa guard role (`material/material.controller.ts:238-255`). Usulan: DTO `{ status: IsEnum(StudentLearningStatus) }` + `@Roles(STUDENT)`.

---

## 11. BE-11 — Waktu Server untuk Timer Ujian

`GET /student-exams/:id/questions` mengembalikan `exam.duration_minutes` dan `session.started_at` (`exam/exam-execution.service.ts:535-548`); sisa waktu dihitung client. Jika jam HP siswa salah, timer salah (server tetap memvalidasi saat submit dengan toleransi 3 menit, `:683-690`).

Usulan tambahan field: `"server_time": "ISO"` dan `"remaining_seconds": number` (mempertimbangkan `late_submission_allowed_minutes` sesuai kebijakan). Mobile akan memakai `remaining_seconds` jika ada, fallback ke perhitungan `started_at`.

---

## 12. BE-12 — Batas Keterlambatan pada Update Submisi

- `POST /assignment-submissions` menolak setelah `dueDate + 7 hari` (`assignment/assignment-submission.service.ts:73-83`).
- `PATCH /assignment-submissions/:id` (dipakai untuk kumpul ulang) **tidak** memeriksa batas itu (`:272-320`) → siswa bisa mengganti berkas kapan saja selama belum dinilai.
- Usulan: terapkan pengecekan yang sama di `update()` untuk role STUDENT, kecuali status `returned` (dikembalikan guru untuk revisi).
- Catatan web: tombol "ubah pengumpulan" di web memanggil **POST** (bukan PATCH) sehingga selalu `400 "Submission already exists for this assignment"` (`sivara-frontend/src/views/student/assignments/index.jsx:173-200`). Perbaiki web agar memakai PATCH dengan `submission.id`.

---

## 13. Catatan Kecil (Non-blocking)

- `ExamDisplayStatus` di DTO berisi nilai lowercase (`exam/dto/exam-with-status-response.dto.ts:5-14`) sementara `AGENTS.md` backend menyebut enum UPPER_SNAKE_CASE — dokumentasikan agar klien tidak salah.
- `/auth/me` tidak mengembalikan nama kelas; `student_profiles` tidak punya relasi kelas (kelas via `class_enrollments`). Mobile mengambil `className` dari `GET /dashboard/student`. Opsional: tambahkan `className` ke `/auth/me` untuk siswa.
- Submit ujian mengembalikan `{ message }` saja; nilai dihitung async (queue). Jika ingin layar hasil, tambahkan `GET /student-exams/:id/result`.
