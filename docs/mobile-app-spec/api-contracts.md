# SIVARA LMS — Mobile App API Contracts (Student Portal)
## Kontrak Aktual Backend NestJS — Terverifikasi terhadap Kode

> **Backend**: `sivara-backend` (NestJS + TypeORM, database-per-tenant)
> **Diverifikasi**: 2026-10-28, setiap kontrak disertai rujukan `file:line`.
> **Aturan**: Hanya endpoint yang **sudah ada** di kode. Endpoint yang belum ada / perlu diubah → [`backend-requirements-mobile.md`](./backend-requirements-mobile.md) (ID `BE-xx`).
> **Konvensi**: Semua path di bawah relatif terhadap base URL yang sudah berisi prefix `/api`.

---

## 1. Transport

### 1.1. Base URL & Tenant

| Lingkungan | Base URL | Tenant resolution |
| :--- | :--- | :--- |
| Dev (Expo Go di iPhone, backend di PC Windows) | `http://<IPv4-LAN-PC>:3001/api` | Header `X-Tenant-Context: <slug>` dibaca `TenantMiddleware` (`multi-tenant/middleware/tenant.middleware.ts:58-115`) |
| Produksi (infrastruktur saat ini) | `https://<slug>.sivara.id/api` | Nginx menimpa `X-Tenant-Context` dari subdomain (`deployment-sivara/docker/nginx.conf:30-56`) |

- Backend listen di `0.0.0.0` port `PORT || 3001` (`main.ts:138-139`), prefix global `api` (`main.ts:94`).
- **Selalu kirim** `X-Tenant-Context` dari mobile (dev wajib; prod tidak berbahaya karena ditimpa Nginx).
- ⚠️ Jangan memakai `https://api.sivara.id/api` dengan Nginx saat ini — slug akan terbaca `api` → `404 Tenant not found`. Lihat **BE-01**.
- ⚠️ Request **tanpa** header dan tanpa subdomain akan jatuh ke tenant default `spensixkita` (`tenant.middleware.ts:143-151`). Client **wajib** menolak mengirim request tanpa slug.
- CORS tidak relevan untuk native: request tanpa `Origin` diizinkan (`main.ts:40-43`).

### 1.2. Headers

```http
Accept: application/json
Content-Type: application/json            (multipart untuk upload — biarkan Axios/fetch set boundary)
Authorization: Bearer <access_token>      (semua endpoint kecuali login, refresh, school/public)
X-Tenant-Context: <slug>                  (semua endpoint)
```
`X-Academic-Year-Id` ada di CORS allow-list (`main.ts:87`) dan dikirim web bila ada di localStorage, tetapi **tidak diperlukan** untuk endpoint siswa di dokumen ini.

### 1.3. Envelope Respons Sukses

`ResponseInterceptor` (`common/interceptors/response.interceptor.ts:47-88`):

| Bentuk return controller | Body yang diterima client |
| :--- | :--- |
| Objek/array biasa | `{ success: true, message: "Request successful", data: <T>, timestamp, statusCode }` |
| Objek yang **sudah** punya field `success` (mis. `AuthResponseDto`, `SuccessResponseDto`) | **Diteruskan apa adanya** + `statusCode`/`timestamp` jika belum ada |

Konsekuensi untuk client (sama dengan `sivara-frontend/src/api/httpClient.js:151-160`):
```ts
// unwrap: jika body punya key 'data' → pakai body.data, selain itu pakai body
const unwrap = (body: any) => (body && typeof body === 'object' && 'data' in body ? body.data : body);
```
- `POST /auth/login` dan `POST /auth/refresh` **tidak** punya `data` → token ada di root body.
- `GET /auth/me`, `GET /school/public` → `SuccessResponseDto` → payload di `data`.

### 1.4. Envelope Error

`GlobalExceptionFilter` (`common/filters/global-exception.filter.ts:125-137`):
```jsonc
{
  "success": false,
  "message": "Token ujian tidak valid. Silakan periksa kembali token yang diberikan oleh guru/pengawas.",
  "errors": ["..."],          // hanya jika ValidationPipe mengembalikan array
  "error": "Unauthorized",
  "statusCode": 401,
  "timestamp": "2026-10-28T08:00:00.000Z",
  "path": "/api/student-exams/<id>/start",
  "stack": "..."              // hanya NODE_ENV !== 'production' — jangan ditampilkan ke user
}
```
Pesan generik 404/403/401 sudah di-humanize ke Bahasa Indonesia (`:45-58`). Error DB unik/FK/not-found diubah ke 409/400/404 dengan pesan Indonesia (`:70-111`).

### 1.5. Rate Limit

`/student-exams/*`: `30 req/1s`, `120 req/10s`, `400 req/60s` per client (`exam/exam-execution.controller.ts:23-27`). Saat `429`, web memberi backoff 5 detik (`StudentExamRunnerView.jsx:290-293`) — mobile harus melakukan hal yang sama.

### 1.6. Format Waktu

- Timestamp: ISO 8601 UTC (`2026-10-29T15:59:59.000Z`).
- Jam jadwal: `HH:MM:SS` (mis. `07:30:00`) — tampilkan `substring(0, 5)`.
- Tanggal ujian: `YYYY-MM-DD`.
- Zona sekolah: backend menghitung "hari ini" dengan `Asia/Makassar` (WITA) di dashboard (`dashboard/dashboard.service.ts:739-740`).

---

## 2. Sekolah (Tenant) — Publik

### 2.1. `GET /school/public` — Profil & Branding Sekolah
- **Auth**: tidak perlu JWT. **Wajib** `X-Tenant-Context`.
- **Kode**: `school-setting/school-setting.controller.ts:60-79` (`@UseGuards(TenantGuard)` di level class).
- **Kegunaan mobile**: validasi kode sekolah (slug) yang diketik/di-scan + header login bermerek.

```jsonc
// 200 OK
{
  "success": true,
  "message": "Public school settings retrieved successfully",
  "data": {
    "schoolName": "SMP Negeri 6 Denpasar",
    "educationLevel": "SMP",
    "schoolStatus": "Negeri",
    "accreditation": "A",
    "headmasterName": "…",
    "address": "…",
    "city": "Denpasar",
    "province": "Bali",
    "phone": "…",
    "email": "…",
    "website": "…",
    "logoUrl": "/api/storage/school-assets/logo.png",   // bisa absolut (https://…), relatif (/api/storage/…), atau null
    "backgroundUrl": null
  },
  "timestamp": "…",
  "statusCode": 200
}
```
- Slug tidak terdaftar → `404` `"Tenant not found"`; tenant nonaktif/suspend/pending → `403` (`tenant.middleware.ts:72-98`).
- Nilai field (`educationLevel`, `schoolStatus`, dll.) berasal dari pengaturan sekolah; contoh di atas ilustratif.
- **URL relatif** (`/api/storage/...`) harus di-resolve terhadap **origin** base URL (tanpa `/api` ganda): `new URL(logoUrl, 'http://192.168.1.15:3001')`.

> Pencarian daftar sekolah (autocomplete) **belum ada** → **BE-07**.

---

## 3. Autentikasi (`/auth`) — `auth/auth.controller.ts`

Controller memakai `@UseGuards(TenantGuard)` (`:49`) → **semua** endpoint auth butuh `X-Tenant-Context`.

### 3.1. `POST /auth/login`
- **Body** (`auth/dto/login.dto.ts`):
  ```json
  { "email": "farhan@sekolah.sch.id", "password": "********" }
  ```
  `email` divalidasi `@IsEmail()` → **login dengan NIS belum didukung** (**BE-06**). Web juga mengirim input apa pun sebagai `email` (`sivara-frontend/src/api/auth.js:24-30`).
- **200 OK** — body **flat** (tidak di dalam `data`) (`auth/dto/auth-response.dto.ts:4-49`, `auth/auth.service.ts:80-124`):
  ```jsonc
  {
    "success": true,
    "message": "Login successful",
    "access_token": "eyJ…",
    "refresh_token": "eyJ…",
    "expires_in": 28800,          // 8 jam
    "token_type": "Bearer",
    "user": {
      "id": "uuid",
      "fullName": "Ahmad Farhan Pratama",
      "email": "farhan@sekolah.sch.id",
      "role": "STUDENT",
      "IDNumber": "2024001",      // NIS siswa
      "avatarUrl": null,
      "isActive": true,
      "createdAt": "…",
      "updatedAt": "…"
    },
    "timestamp": "…",
    "statusCode": 200
  }
  ```
  `user` di sini **tanpa** profil siswa (relasi tidak di-load). Setelah login, panggil `GET /auth/me` (pola web: `contexts/AuthContext.jsx:222-246`).
- **Masa berlaku**: access `8h`, refresh `7d` (`auth.service.ts:105-111`). JWT memuat `tenantId` & `tenantSlug` (`:100-103`).
- **401**: `"Invalid email or password"`. **400**: validasi (mis. `"Please provide a valid email address."`).
- **Role check**: backend **tidak** membatasi role saat login. Mobile siswa **wajib** menolak `user.role !== 'STUDENT'` di client dan menampilkan pesan.

### 3.2. `POST /auth/refresh`
- **Body**: `{ "refresh_token": "eyJ…" }` (`auth.controller.ts:174-186`). Wajib `X-Tenant-Context` yang sama (token dengan tenant berbeda → `401 "Token not valid for this tenant"`, `auth.service.ts:143-150`).
- **200 OK** (flat):
  ```json
  { "success": true, "message": "Token refreshed successfully", "access_token": "eyJ…", "expires_in": 900, "token_type": "Bearer", "timestamp": "…", "statusCode": 200 }
  ```
  - `expires_in: 900` adalah **default yang salah** di DTO (`auth-response.dto.ts:74`); masa berlaku sebenarnya 8 jam. **Jangan** memakai `expires_in` untuk penjadwalan — andalkan 401 → refresh.
  - **Tidak** ada `refresh_token` baru (tanpa rotasi). Refresh token lama tetap berlaku sampai 7 hari sejak login → setelah itu user harus login ulang. Lihat **BE-09**.

### 3.3. `GET /auth/me`
- **Auth**: Bearer. **Kode**: `auth.controller.ts:357-387`, `user/tenant-user.service.ts:103-123`.
- **200 OK** → `data`:
  ```jsonc
  {
    "id": "uuid", "fullName": "…", "email": "…", "role": "STUDENT",
    "IDNumber": "2024001", "avatarUrl": null, "isActive": true,
    "createdAt": "…", "updatedAt": "…",
    "studentProfile": {                       // entity StudentProfile (student/entities/student-profile.entity.ts)
      "userId": "uuid",
      "grade": "…|null",                      // enum StudentGrade
      "enrollmentStatus": "…",                // enum EnrollmentStatus (default ACTIVE)
      "dateOfBirth": "YYYY-MM-DD|null",
      "gender": "string|null",
      "address": "string|null",
      "phoneNumber": "string|null",
      "parentName": "string|null",
      "parentPhone": "string|null",
      "emergencyContact": "string|null",
      "emergencyPhone": "string|null",
      "createdAt": "…", "updatedAt": "…"
    },
    "teacherProfile": null,
    "profile": { /* sama dengan studentProfile */ }
  }
  ```
  - **Tidak ada** `studentNumber` maupun nama kelas di profil. NIS = `IDNumber`. Nama kelas → `GET /dashboard/student` (`student.className`).

### 3.4. `POST /auth/logout`
- **Auth**: Bearer. **200** → `data: { "email": "…" }` (`auth.controller.ts:319-355`).
- Tidak ada pencabutan token di server. Mobile tetap harus menghapus token lokal.

---

## 4. Dashboard Siswa — `GET /dashboard/student`

- **Auth**: Bearer, role STUDENT (`dashboard/dashboard.controller.ts:21-40`).
- **Kode respons**: `dashboard/dashboard.service.ts:556-818`.

```jsonc
// data
{
  "student": {
    "id": "uuid",
    "fullName": "Ahmad Farhan Pratama",
    "className": "7A",                       // dari class_enrollments; fallback "Belum Terdaftar Kelas"
    "studentNumber": "2024001",              // = users.IDNumber; fallback "-"
    "avatarUrl": null
  },
  "schoolName": "SMP Negeri 6 Denpasar",    // dari school_settings; "" jika kosong
  "academicYear": "2026/2027 (Semester Ganjil)", // fallback "Tahun Ajaran Aktif (Belum Dikonfigurasi)"
  "stats": {
    "totalCourses": 6,
    "attendanceRate": 96.5,
    "pendingAssignments": 2,
    "upcomingExams": 1,
    "averageScore": 87.5,                    // NULL jika belum ada nilai
    "gradedCount": 4
  },
  "todaySchedule": [
    {
      "courseId": "uuid",
      "courseName": "Ilmu Pengetahuan Alam 7A",
      "subjectName": "Ilmu Pengetahuan Alam", // fallback "Mata Pelajaran"
      "teacherName": "I Ketut …",             // fallback "Guru Pengampu"
      "topic": "Pertemuan 4: Struktur Sel",   // = course_sessions.title hari ini; fallback "KBM Tatap Muka Kurikulum Merdeka"
      "schedule": { "startTime": "07:30", "endTime": "09:00", "room": "Lab IPA 1" },
      "currentSession": {                      // null jika tidak ada sesi hari ini
        "id": "uuid", "sessionNumber": 4, "title": "Pertemuan 4: …",
        "status": "IN_PROGRESS"                 // PLANNED | IN_PROGRESS | COMPLETED | CANCELLED | RESCHEDULED
      },
      "isLive": true
    }
  ],
  "upcomingDeadlines": [                       // maks 5, urut dueDate ASC
    {
      "id": "uuid", "title": "…", "courseName": "…",
      "dueDate": "ISO",
      "status": "NOT_SUBMITTED",               // UPPERCASE dari submission.status atau NOT_SUBMITTED
      "daysRemaining": 2
    }
  ],
  "recentGrades": [                            // maks 5 gabungan tugas + ujian, urut gradedAt DESC
    { "type": "assignment", "assignmentTitle": "…", "courseName": "…", "score": 92, "maxScore": 100, "gradedAt": "ISO" },
    { "type": "exam", "assignmentTitle": "Ujian: …", "courseName": "…", "score": 88, "maxScore": 100, "gradedAt": "ISO" }
  ]
}
```
- `isLive = session.status === IN_PROGRESS || (jam sekarang WITA ∈ [start,end] && session.status !== COMPLETED)` (`:751-752`).
- `averageScore` dihitung dari **5 submisi terbaru + 5 sesi ujian COMPLETED terbaru** saja (`:684-737`), bukan seluruh riwayat.

---

## 5. Jadwal — `GET /courses/my-courses`

- **Auth**: Bearer; role STUDENT memanggil `findCoursesForStudent` (`course/course.controller.ts:132-155`, `course/course.service.ts:271-294`): course `is_active = true` dari kelas dengan enrollment `ACTIVE`, urut `name ASC`.
- **Respons**: `data: CourseResponseDto[]` (`course/dto/course-response.dto.ts:132-191`).

```jsonc
{
  "id": "uuid",
  "name": "Ilmu Pengetahuan Alam 7A",
  "description": "string|null",
  "status": "…",                          // CourseStatus
  "is_active": true,
  "total_planned_sessions": 14,
  "academic_year_id": "uuid",
  "subject_id": "uuid",
  "class_id": "uuid",
  "teacher_id": "uuid|null",
  "is_live": false,
  "created_at": "…", "updated_at": "…",
  "academic_year": {                      // AcademicYearResponseDto
    "id": "uuid", "year": "2026/2027", "semester": 1,   // 1 = Ganjil, 2 = Genap (NUMBER)
    "name": "…", "start_date": "…", "end_date": "…",
    "description": "…", "is_active": true, "status": "…"
  },
  "subject": { "id": "uuid", "name": "Ilmu Pengetahuan Alam", "code": "IPA", "description": "…", "is_active": true, "…": "…" },
  "class":   { "id": "uuid", "name": "7A", "is_active": true, "homeroom_teacher_id": "uuid|null", "…": "…" },
  "teacher": { "id": "uuid", "fullName": "I Ketut …", "email": "…", "role": "TEACHER", "IDNumber": "…", "avatarUrl": null },
  "schedules": [
    { "id": "uuid", "dayOfWeek": "MONDAY", "startTime": "07:30:00", "endTime": "09:00:00", "room": "Lab IPA 1", "isActive": true }
  ],
  "schedule": "Senin 07:30-09:00",        // ringkasan schedules[0]
  "time_start": "07:30:00",
  "time_end": "09:00:00",
  "room": "Lab IPA 1"                     // schedules[0].room || course.room || 'Lapangan'
}
```
- `dayOfWeek`: `MONDAY … SUNDAY` (UPPERCASE).
- `academic_year.semester` adalah **angka** — format label sendiri: `semester === 1 ? 'Ganjil' : 'Genap'`.

---

## 6. Tugas

### 6.1. `GET /assignments/my-assignments`
- **Auth**: Bearer, role STUDENT (`assignment/assignment.controller.ts:80-93`).
- **Respons**: `data: AssignmentResponseDto[]` (`assignment/dto/assignment-response.dto.ts:122-171`):
```jsonc
{
  "id": "uuid",
  "title": "Laporan Pengamatan Struktur Sel",
  "description": "string|null",
  "instructions": "string|null",
  "dueDate": "ISO",
  "submissionType": "FILE_UPLOAD",        // FILE_UPLOAD | EXTERNAL_LINK | BOTH (assignment/entities/assignment.entity.ts:18-20)
  "maxScore": 100,
  "autoEnrollStudents": true,
  "isActive": true,
  "courseId": "uuid",
  "sessionId": "uuid|null",
  "academic_year_id": "uuid",
  "createdAt": "…", "updatedAt": "…",
  "course": { "id": "uuid", "name": "Ilmu Pengetahuan Alam 7A" },          // TANPA subject/teacher (BE-03)
  "session": { "id": "uuid", "sessionNumber": 3, "title": "…|null" },      // hanya jika ter-link
  "academic_year": { "id": "uuid", "name": "…", "start_date": "…", "end_date": "…", "is_active": true },
  "totalSubmissions": 1, "submittedCount": 1, "gradedCount": 0              // hanya jika relasi submissions di-load
}
```
- **Tidak** ada objek `submission` di dalam assignment → gabungkan dengan §6.2 berdasarkan `submission.assignment.id === assignment.id` (pola web `views/student/assignments/index.jsx:84-130`).
- **Tidak** ada lampiran soal dari guru (BE-03).

### 6.2. `GET /assignment-submissions/my-submissions`
- **Auth**: Bearer, role STUDENT (`assignment/assignment-submission.controller.ts:127-131`); urut `submittedAt DESC`.
- **Respons**: `data: AssignmentSubmissionResponseDto[]` (`assignment/dto/assignment-submission-response.dto.ts:60-93`):
```jsonc
{
  "id": "uuid",
  "assignment": {
    "id": "uuid", "title": "…", "dueDate": "ISO",
    "course": { "id": "uuid", "name": "…" }
  },
  "student": { "id": "uuid", "fullName": "…", "email": "…", "nis": "2024001" },
  "submissionDate": "ISO|null",           // = entity.submittedAt
  "filePath": "https://cdn…/uploads/<slug>/assignments/file-….pdf | /api/storage/uploads/… | null",
  "externalLink": "string|null",
  "submissionText": "string|null",
  "status": "submitted",                  // not_submitted | submitted | late | graded | returned | resubmitted
  "grade": 92,                            // NILAI (score ?? gradeValue); null jika belum dinilai
  "feedback": "string|null",
  "remarks": "string|null",
  "createdAt": "ISO", "updatedAt": "ISO"
}
```
- ⚠️ **Tidak ada** `score`, `fileName`, `gradedAt`, `assignment.maxScore` (**BE-02**). Mapping mobile:
  - skor = `grade`; maxScore dari `my-assignments`
  - waktu kumpul = `submissionDate ?? createdAt`; waktu dinilai ≈ `updatedAt`
  - nama berkas = `decodeURIComponent(filePath.split('/').pop())`

### 6.3. `POST /assignment-submissions` — Kumpulkan / Kumpulkan Ulang
- **Auth**: Bearer, role STUDENT. **Content-Type**: `multipart/form-data` (atau JSON jika tanpa file).
- **Kode**: `assignment-submission.controller.ts:29-103`, DTO `assignment/dto/create-assignment-submission.dto.ts`.

| Field | Tipe | Wajib | Catatan |
| :--- | :--- | :--- | :--- |
| `assignmentId` | UUID | ✅ | `@IsUUID()` |
| `submissionText` | string | – | catatan siswa |
| `externalLink` | string | – | untuk `submissionType` `EXTERNAL_LINK`/`BOTH` |
| `remarks` | string | – | |
| `file` | binary | – | **satu file saja** (`FileInterceptor('file')`) |

- **File diterima**: mimetype PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, TXT, JPEG, PNG, WEBP, ZIP — atau ekstensi `pdf|doc|docx|ppt|pptx|xls|xlsx|txt|zip|jpg|jpeg|png|webp` (`:35-53`). **Maks 25 MB** (`:32`). HEIC (default kamera iPhone) **tidak** diterima → konversi ke JPEG di client.
- **Aturan waktu** (`assignment/assignment-submission.service.ts:68-83`): lewat `dueDate` → status `late`; lewat `dueDate + 7 hari` → `400 "Submissions are no longer accepted…"`.
- **Perilaku** (`assignment-submission.service.ts:93-146`):
  - Baris submisi berstatus `not_submitted` (dibuat otomatis saat guru membuat tugas dengan auto-enroll) → **diperbarui** menjadi `submitted`/`late`.
  - Tidak ada baris → dibuat baru.
  - Baris dengan status lain (`submitted`, `late`, `graded`, …) → **`400 "Submission already exists for this assignment"`**. POST **tidak bisa** dipakai untuk kumpul ulang — pakai §6.4.
- Error lain: `404 "Assignment not found"`, `400 "Assignment submissions are currently disabled"` (tugas nonaktif).
- **Respons 201**: `AssignmentSubmissionResponseDto` (bentuk sama dengan §6.2).
- ⚠️ Web memanggil POST juga untuk "Ubah Pengumpulan" (`views/student/assignments/index.jsx:173-200`, `components/AssignmentDetailModal.jsx:862`) → selalu gagal 400. **Jangan ditiru.**

### 6.4. `PATCH /assignment-submissions/:id` — Ubah / Kumpul Ulang
- **Auth**: Bearer, role TEACHER/STUDENT. **Content-Type**: `multipart/form-data` dengan `file` opsional, atau JSON (`assignment-submission.controller.ts:183-214`).
- **Body** (`assignment/dto/update-assignment-submission.dto.ts`): `submissionText?`, `externalLink?`, `remarks?` (+ `file?`). Field `grade`/`feedback` di DTO **diabaikan** oleh service untuk siswa.
- **Aturan** (`assignment-submission.service.ts:258-329`): hanya pemilik; status `graded` → `400 "Cannot update graded submission"`; status harus `not_submitted | submitted | late | returned`, selain itu `400 "Cannot update submission with current status"`. Status di-set ulang ke `submitted`/`late` berdasarkan `dueDate`; `submissionDate` = sekarang. File hanya diganti jika `file` dikirim.
- ⚠️ PATCH **tidak** menerapkan batas 7 hari keterlambatan (berbeda dengan POST). Mobile **wajib** menyembunyikan tombol ubah jika `now > dueDate + 7 hari` agar konsisten dengan web (`AssignmentDetailModal.jsx:81-84`). Lihat BE-12.
- **Respons 200**: `AssignmentSubmissionResponseDto`.

### 6.5. `GET /assignment-submissions/:id/download` (alias `/:id/view`)
- Role TEACHER/STUDENT, stream berkas dari storage (`assignment-submission.controller.ts:216-254`). Siswa hanya bisa mengunduh submisinya sendiri (`findOne` memeriksa kepemilikan). Gunakan ini (dengan Bearer) untuk membuka berkas yang sudah dikumpulkan.

---

## 7. Materi Belajar

### 7.1. `GET /materials`
- **Auth**: Bearer (`material/material.controller.ts:45-106`). **Tidak di-scope per siswa** — mengembalikan seluruh materi tenant (lihat **BE-04**). Query opsional: `subject_id`, `course_id`, `created_by`.
- **Respons**: `data: MaterialResponseDto[]` (`material/dto/material-response.dto.ts:119-160`):
```jsonc
{
  "id": "uuid",
  "title": "Pengenalan Mikroskop Cahaya",
  "description": "string|null",
  "status": "INCOMPLETE",                   // MaterialStatus milik GURU (COMPLETED|INCOMPLETE) — BUKAN progres siswa
  "is_active": true,
  "subject_id": "uuid",
  "course_id": "uuid|null",                 // null = materi global per mapel
  "academic_year_id": "uuid|null",
  "created_by": "uuid",
  "created_at": "…", "updated_at": "…",
  "creator": { "id": "uuid", "fullName": "I Ketut …", "avatarUrl": null },
  "subject": { "id": "uuid", "name": "Ilmu Pengetahuan Alam", "code": "IPA" },
  "academic_year": { "id": "uuid", "name": "…", "start_date": "…", "end_date": "…", "is_active": true },
  "materialDetails": [                      // MaterialDetailResponseDto (material/dto/material-detail-response.dto.ts:105-126)
    {
      "id": "uuid",
      "material_id": "uuid",
      "content_type": "pdf",                // pdf | youtube | external_link (material/entities/material-detail.entity.ts:14-16)
      "title": "Modul Mikroskop",
      "description": "string|null",
      "file_path": "string|null",
      "file_url": "/api/material-details/<id>/download",   // atau URL absolut jika file_path http(s)
      "external_url": "string|null",
      "youtube_url": "string|null",
      "youtube_video_id": "string|null",
      "file_size": 1024000,                 // bytes|null
      "file_type": "application/pdf",       // mimetype|null
      "order_index": 1,
      "is_active": true,
      "created_at": "…", "updated_at": "…"
    }
  ]
}
```

### 7.2. `GET /materials/progress/my`
- **Auth**: Bearer (`material.controller.ts:126-138`, `material/material.service.ts:370-382`).
- **Respons**: `data: Record<materialId, "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED">` — hanya materi yang pernah disentuh; yang tidak ada di map = `NOT_STARTED`.

### 7.3. `POST /materials/:id/progress`
- **Body**: `{ "status": "IN_PROGRESS" }` — default `IN_PROGRESS` bila kosong (`material.controller.ts:238-255`). Enum **tidak divalidasi** di server (BE-10) → client hanya boleh mengirim 3 nilai di atas.
- **Respons**: entity `StudentMaterialProgress` (`id, student_id, material_id, status, last_accessed_at, created_at, updated_at`).
- Web memanggil ini dengan `IN_PROGRESS` saat siswa membuka video/dokumen (`components/MaterialDetailModal.jsx:73-74, 97-98`).

### 7.4. `PATCH /materials/:id/toggle-completion`
- Untuk role STUDENT: toggle `COMPLETED ↔ IN_PROGRESS` (`material.controller.ts:220-236`, `material.service.ts:387-419`).
- **Respons**: `data: { "materialId": "uuid", "status": "COMPLETED" }`.

### 7.5. `GET /material-details/:id/download` dan `GET /material-details/:id/view`
- **Auth**: Bearer (`material/material-detail.controller.ts:44, 252-300`). Stream berkas dengan `Content-Disposition` & `Content-Type` dari `file_type`.
- `file_url` relatif `/api/material-details/<id>/download` → gabungkan dengan origin base URL.

---

## 8. Ujian CBT (`/student-exams`) — `exam/exam-execution.controller.ts`

Semua endpoint: `JwtAuthGuard + TenantGuard + RolesGuard`, role STUDENT, rate limit §1.5.

### 8.1. `GET /student-exams/with-status`
- **Kode**: `exam/exam-execution.service.ts:124-…`, DTO `exam/dto/exam-with-status-response.dto.ts`.
- Cakupan: ujian `PUBLISHED` untuk course di kelas siswa **atau** ujian tanpa course dengan `class_level = student.grade`. Tidak ada `student_profiles` → `404 "Data siswa tidak ditemukan"`.
```jsonc
{
  "id": "uuid",
  "title": "Sumatif Tengah Semester IPA",
  "description": "string|null",
  "date": "2026-10-28",
  "start_time": "08:00:00",
  "end_time": "09:30:00",
  "duration_minutes": 90,
  "late_submission_allowed_minutes": 0,
  "score_published": false,
  "has_token": true,
  "subject": { "id": "uuid", "name": "Ilmu Pengetahuan Alam" },
  "created_by": { "id": "uuid", "name": "I Ketut …" },
  "questions": { "total": 40, "multiple_choice": 35, "essay": 5 },
  "session": null,                            // atau ExamSessionDto:
  // { "id": "uuid", "status": "ongoing", "started_at": "ISO|null", "submitted_at": "ISO|null",
  //   "final_score": 85.5|null, "is_late_submission": false }
  "display_status": "active",
  "time_until_start_ms": 0,
  "time_until_end_ms": 5400000
}
```
- `display_status` (lowercase): `upcoming | active | ongoing | late_submitted | needs_grading | completed | completed_hidden | expired` (`exam-with-status-response.dto.ts:5-14`).
- `session.status` (lowercase): `not_started | ongoing | needs_grading | completed` (`exam/entities/exam-session.entity.ts:16-20`).
- State UI turunan **wajib** memakai aturan web `getStudentExamState` (`views/student/exams/examStatus.js:15-24`) — lihat `modules-spec.md` §6.

### 8.2. `POST /student-exams/:id/start`
- **Body**: `{ "token": "SPX01" }` — opsional untuk ujian tanpa token (`exam/dto/student-exam.dto.ts:3-7`). Token dibandingkan **case-insensitive** setelah `trim().toUpperCase()` (`exam-execution.service.ts:407-420`); token grup ujian dipakai bila ujian bagian dari grup (`:405`).
- **Respons 201**: entity `ExamSession` (dengan `exam`). Jika sesi sudah ada & belum selesai → sesi lama dikembalikan (melanjutkan) tanpa cek token (`:390-402`).
- **Error**:
  - `404` ujian tidak ada / belum dipublikasikan
  - `403 "Anda tidak terdaftar pada rombel kelas untuk ujian ini."`
  - `400 "Anda sudah menyelesaikan ujian ini."`
  - `400 "Token ujian wajib diisi untuk memulai ujian ini."`
  - `401 "Token ujian tidak valid. …"`  ⚠️ **401 bisnis, bukan sesi kedaluwarsa** — lihat aturan refresh di `architecture-and-skills.md` §5.
- Endpoint lain yang ada tetapi **tidak dipakai** web siswa: `POST /student-exams/start-by-token`, `GET /student-exams`.

### 8.3. `GET /student-exams/:id/questions`
- **Kode**: `exam-execution.service.ts:479-549`.
- Tanpa sesi: ujian tanpa token → sesi otomatis dibuat; ujian bertoken → `401 "Sesi ujian belum dimulai. Silakan masukkan token ujian terlebih dahulu."` (`:491-501`).
```jsonc
// data
{
  "exam": { "id": "uuid", "title": "…", "duration_minutes": 90 },
  "session": { "id": "uuid", "status": "ongoing", "started_at": "ISO", "submitted_at": null },
  "questions": [
    {
      "id": "uuid",
      "exam_id": "uuid",
      "type": "multiple_choice",               // multiple_choice | essay (exam/entities/exam-question.entity.ts:13-16)
      "text": "Bagian mikroskop yang …",
      "image_url": "string|null",
      "options": [ { "id": "a", "text": "Makrometer" }, { "id": "b", "text": "Mikrometer" } ],  // [] untuk essay
      "weight": 10,
      "order": 1,
      "created_at": "…", "updated_at": "…",
      "student_answer": "a",                   // draft Redis ?? jawaban DB ?? null
      "is_flagged": false
    }
  ]
}
```
- `correct_answer` **tidak** dikirim (`:507`). Soal diurut `order ASC`.
- `options` bertipe `jsonb` bebas. Web menangani dua bentuk (`StudentExamRunnerView.jsx:1026-1033`): objek `{ id, text }` → nilai jawaban = `id` (fallback huruf `a,b,c…` sesuai indeks); string → nilai jawaban = huruf `a,b,c…`. **Mobile wajib memakai aturan yang sama**.
- Tidak ada `remaining_seconds` / `server_time` (BE-11). Sisa waktu = `duration_minutes*60 − (now − started_at)` (`StudentExamRunnerView.jsx:137-144`).

### 8.4. `PATCH /student-exams/:id/draft-sync` — Autosave **per soal**
- **Body** (`exam/dto/student-exam.dto.ts:9-21`):
  ```json
  { "question_id": "uuid", "answer": "a", "is_flagged": false }
  ```
  `question_id` wajib; `answer` string (essay = teks; kosong = `""`); `is_flagged` = tanda **ragu-ragu**.
- **200** → `data: { "success": true }` (`exam-execution.service.ts:554-591`).
- `400 "Sesi ujian tidak ditemukan atau sudah berakhir."` jika sesi tidak `ongoing`.

### 8.5. `POST /student-exams/:id/submit`
- **Body** (`exam-execution.controller.ts:94-117`) — kirim **semua** jawaban sebagai jaminan akhir:
  ```json
  { "answers": [ { "question_id": "uuid", "answer": "a", "selected_option": "a", "is_flagged": false } ] }
  ```
  Server menyimpan `answer ?? selected_option` (`exam-execution.service.ts:646-668`).
- **201** → `data: { "message": "Jawaban ujian berhasil dikirim." }` (`:730`). **Tidak** mengembalikan nilai — penilaian berjalan async via queue (fallback sinkron) (`:714-728`). Ujian dengan essay → status `needs_grading`.
- Server memvalidasi durasi (`started_at + duration + late_allowed + 3 menit`) dan jadwal `end_time`; terlambat ditandai `is_late_submission`, jawaban **tidak** dibuang (`:670-701`).
- `400 "Ujian sudah disubmit sebelumnya atau sesi sudah berakhir."` → perlakukan sebagai sukses idempoten di UI (muat ulang daftar).

---

## 9. Ringkasan Endpoint yang Dipakai Mobile (Fase 1)

| Modul | Method & Path | Dipakai di layar |
| :--- | :--- | :--- |
| Sekolah | `GET /school/public` | Kode sekolah, QR, Login |
| Auth | `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me`, `POST /auth/logout` | Login, sesi, Profil |
| Dashboard | `GET /dashboard/student` | Beranda, Nilai, Profil |
| Jadwal | `GET /courses/my-courses` | Jadwal, Materi (scoping) |
| Tugas | `GET /assignments/my-assignments`, `GET /assignment-submissions/my-submissions`, `POST /assignment-submissions`, `PATCH /assignment-submissions/:id`, `GET /assignment-submissions/:id/download` | Tugas, Nilai |
| Materi | `GET /materials`, `GET /materials/progress/my`, `POST /materials/:id/progress`, `PATCH /materials/:id/toggle-completion`, `GET /material-details/:id/download` | Materi |
| Ujian | `GET /student-exams/with-status`, `POST /student-exams/:id/start`, `GET /student-exams/:id/questions`, `PATCH /student-exams/:id/draft-sync`, `POST /student-exams/:id/submit` | Ujian, Runner, Nilai |
