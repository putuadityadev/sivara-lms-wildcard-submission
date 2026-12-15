# SIVARA LMS — Mock Data (Mobile Student App)
## Dataset Offline yang Bentuknya Identik dengan Respons Backend Aktual

> **Aturan**:
> 1. Bentuk JSON di bawah **persis** mengikuti [`api-contracts.md`](./api-contracts.md) — **sesudah unwrap envelope** (`body.data`), kecuali auth yang memang flat.
> 2. Nilai (nama, tanggal, skor) ilustratif. **Nama field, casing, enum, dan nesting tidak boleh diubah.**
> 3. Field yang **belum ada** di backend (lihat `backend-requirements-mobile.md`) **tidak dimasukkan** ke mock. Mock tidak boleh "lebih kaya" dari API nyata.
> 4. Simpan sebagai file di `src/mocks/*.json`; adapter mock hanya dipakai saat `EXPO_PUBLIC_USE_MOCKS=true`.

Tanggal acuan mock: **Rabu, 28 Oktober 2026**, zona `Asia/Makassar` (WITA, UTC+8).

---

## 0. `school-public.json` — `GET /school/public` (sesudah unwrap)

```json
{
  "schoolName": "SMP Negeri 6 Denpasar",
  "educationLevel": "SMP",
  "schoolStatus": "Negeri",
  "accreditation": "A",
  "headmasterName": "Dra. Ni Luh Putu Sari",
  "address": "Jl. Contoh No. 1",
  "city": "Denpasar",
  "province": "Bali",
  "phone": "0361000000",
  "email": "info@sekolah.sch.id",
  "website": null,
  "logoUrl": null,
  "backgroundUrl": null
}
```

---

## 1. `auth-login.json` — `POST /auth/login` (body flat, **tidak** di-unwrap)

```json
{
  "success": true,
  "message": "Login successful",
  "access_token": "mock.access.token",
  "refresh_token": "mock.refresh.token",
  "expires_in": 28800,
  "token_type": "Bearer",
  "user": {
    "id": "7f8b9c1d-4e5f-4a7b-8c9d-0e1f2a3b4c5d",
    "fullName": "Ahmad Farhan Pratama",
    "email": "farhan@sekolah.sch.id",
    "role": "STUDENT",
    "IDNumber": "2024001",
    "avatarUrl": null,
    "isActive": true,
    "createdAt": "2026-07-14T01:00:00.000Z",
    "updatedAt": "2026-07-14T01:00:00.000Z"
  },
  "timestamp": "2026-10-28T00:00:00.000Z",
  "statusCode": 200
}
```

## 2. `auth-me.json` — `GET /auth/me` (sesudah unwrap)

```json
{
  "id": "7f8b9c1d-4e5f-4a7b-8c9d-0e1f2a3b4c5d",
  "fullName": "Ahmad Farhan Pratama",
  "email": "farhan@sekolah.sch.id",
  "role": "STUDENT",
  "IDNumber": "2024001",
  "avatarUrl": null,
  "isActive": true,
  "createdAt": "2026-07-14T01:00:00.000Z",
  "updatedAt": "2026-07-14T01:00:00.000Z",
  "studentProfile": {
    "userId": "7f8b9c1d-4e5f-4a7b-8c9d-0e1f2a3b4c5d",
    "grade": null,
    "enrollmentStatus": "ACTIVE",
    "dateOfBirth": "2013-05-14",
    "gender": "MALE",
    "address": null,
    "phoneNumber": null,
    "parentName": null,
    "parentPhone": null,
    "emergencyContact": null,
    "emergencyPhone": null,
    "createdAt": "2026-07-14T01:00:00.000Z",
    "updatedAt": "2026-07-14T01:00:00.000Z"
  },
  "teacherProfile": null,
  "profile": {
    "userId": "7f8b9c1d-4e5f-4a7b-8c9d-0e1f2a3b4c5d",
    "grade": null,
    "enrollmentStatus": "ACTIVE",
    "dateOfBirth": "2013-05-14",
    "gender": "MALE",
    "address": null,
    "phoneNumber": null,
    "parentName": null,
    "parentPhone": null,
    "emergencyContact": null,
    "emergencyPhone": null,
    "createdAt": "2026-07-14T01:00:00.000Z",
    "updatedAt": "2026-07-14T01:00:00.000Z"
  }
}
```
> Nilai `grade`, `enrollmentStatus`, `gender` mengikuti enum/kolom entity `StudentProfile`; isi nyata tergantung data sekolah.

---

## 3. `dashboard-student.json` — `GET /dashboard/student` (sesudah unwrap)

```json
{
  "student": {
    "id": "7f8b9c1d-4e5f-4a7b-8c9d-0e1f2a3b4c5d",
    "fullName": "Ahmad Farhan Pratama",
    "className": "7A",
    "studentNumber": "2024001",
    "avatarUrl": null
  },
  "schoolName": "SMP Negeri 6 Denpasar",
  "academicYear": "2026/2027 (Semester Ganjil)",
  "stats": {
    "totalCourses": 5,
    "attendanceRate": 96.5,
    "pendingAssignments": 1,
    "upcomingExams": 1,
    "averageScore": 90,
    "gradedCount": 2
  },
  "todaySchedule": [
    {
      "courseId": "c0000000-0000-4000-8000-000000000002",
      "courseName": "Matematika 7A",
      "subjectName": "Matematika",
      "teacherName": "Ni Made Dewi Astuti, M.Pd.",
      "topic": "Pertemuan 5: Operasi Bentuk Aljabar",
      "schedule": { "startTime": "07:30", "endTime": "09:00", "room": "R. Kelas 7A" },
      "currentSession": {
        "id": "e0000000-0000-4000-8000-000000000005",
        "sessionNumber": 5,
        "title": "Pertemuan 5: Operasi Bentuk Aljabar",
        "status": "IN_PROGRESS"
      },
      "isLive": true
    },
    {
      "courseId": "c0000000-0000-4000-8000-000000000003",
      "courseName": "Bahasa Indonesia 7A",
      "subjectName": "Bahasa Indonesia",
      "teacherName": "Drs. Wayan Sudiarta",
      "topic": "KBM Tatap Muka Kurikulum Merdeka",
      "schedule": { "startTime": "09:15", "endTime": "10:45", "room": "R. Kelas 7A" },
      "currentSession": null,
      "isLive": false
    }
  ],
  "upcomingDeadlines": [
    {
      "id": "a0000000-0000-4000-8000-000000000001",
      "title": "Laporan Pengamatan Struktur Sel Bawang Merah",
      "courseName": "Ilmu Pengetahuan Alam 7A",
      "dueDate": "2026-10-29T15:59:59.000Z",
      "status": "NOT_SUBMITTED",
      "daysRemaining": 2
    }
  ],
  "recentGrades": [
    {
      "type": "assignment",
      "assignmentTitle": "Tugas Latihan Aljabar 1",
      "courseName": "Matematika 7A",
      "score": 92,
      "maxScore": 100,
      "gradedAt": "2026-10-26T02:15:00.000Z"
    },
    {
      "type": "exam",
      "assignmentTitle": "Ujian: Kuis Bab 1 IPA",
      "courseName": "Ilmu Pengetahuan Alam 7A",
      "score": 88,
      "maxScore": 100,
      "gradedAt": "2026-10-20T03:30:00.000Z"
    }
  ]
}
```

---

## 4. `my-courses.json` — `GET /courses/my-courses` (sesudah unwrap)

Satu elemen ditulis lengkap; elemen lain mengikuti bentuk yang sama (cukup ganti nilai).

```json
[
  {
    "id": "c0000000-0000-4000-8000-000000000001",
    "name": "Ilmu Pengetahuan Alam 7A",
    "description": "Pembelajaran IPA Terpadu Kurikulum Merdeka",
    "status": "ACTIVE",
    "is_active": true,
    "total_planned_sessions": 14,
    "academic_year_id": "10000000-0000-4000-8000-000000000001",
    "subject_id": "90000000-0000-4000-8000-000000000001",
    "class_id": "20000000-0000-4000-8000-000000000001",
    "teacher_id": "80000000-0000-4000-8000-000000000001",
    "is_live": false,
    "created_at": "2026-07-14T01:00:00.000Z",
    "updated_at": "2026-07-14T01:00:00.000Z",
    "academic_year": {
      "id": "10000000-0000-4000-8000-000000000001",
      "year": "2026/2027",
      "semester": 1,
      "name": "Tahun Ajaran 2026/2027 Semester Ganjil",
      "start_date": "2026-07-13",
      "end_date": "2026-12-19",
      "description": null,
      "is_active": true,
      "status": "ACTIVE"
    },
    "subject": {
      "id": "90000000-0000-4000-8000-000000000001",
      "name": "Ilmu Pengetahuan Alam",
      "code": "IPA",
      "description": null,
      "is_active": true
    },
    "class": {
      "id": "20000000-0000-4000-8000-000000000001",
      "name": "7A",
      "is_active": true,
      "academic_year_id": "10000000-0000-4000-8000-000000000001",
      "homeroom_teacher_id": null
    },
    "teacher": {
      "id": "80000000-0000-4000-8000-000000000001",
      "fullName": "I Ketut Suardana, S.Pd.",
      "email": "suardana@sekolah.sch.id",
      "role": "TEACHER",
      "IDNumber": "198001012005011001",
      "avatarUrl": null,
      "isActive": true,
      "createdAt": "2026-07-14T01:00:00.000Z",
      "updatedAt": "2026-07-14T01:00:00.000Z"
    },
    "schedules": [
      { "id": "30000000-0000-4000-8000-000000000001", "dayOfWeek": "MONDAY", "startTime": "07:30:00", "endTime": "09:00:00", "room": "Lab IPA 1", "isActive": true },
      { "id": "30000000-0000-4000-8000-000000000002", "dayOfWeek": "THURSDAY", "startTime": "09:15:00", "endTime": "10:45:00", "room": "Lab IPA 1", "isActive": true }
    ],
    "schedule": "Senin 07:30-09:00",
    "time_start": "07:30:00",
    "time_end": "09:00:00",
    "room": "Lab IPA 1"
  }
]
```

Elemen tambahan yang disarankan untuk mock (bentuk sama, nilai berbeda):

| `id` (akhiran) | `name` | `subject.name` / `code` | `schedules` |
| :--- | :--- | :--- | :--- |
| `…0002` | Matematika 7A | Matematika / MAT | `WEDNESDAY 07:30–09:00`, `FRIDAY 09:15–10:45` |
| `…0003` | Bahasa Indonesia 7A | Bahasa Indonesia / BINDO | `WEDNESDAY 09:15–10:45` |
| `…0004` | Informatika 7A | Informatika / INF | `TUESDAY 07:30–09:00` (room `Lab Komputer`) |
| `…0005` | PJOK 7A | Pendidikan Jasmani, Olahraga, dan Kesehatan / PJOK | `WEDNESDAY 10:00–11:30` → **sengaja bentrok** dengan Bahasa Indonesia untuk menguji badge "Jadwal Bentrok" |

> Nilai enum `status` (`CourseStatus`) dan `academic_year.status` di atas ilustratif — sesuaikan dengan enum di `sivara-backend` bila mock dipakai untuk test kontrak.

---

## 5. `my-assignments.json` — `GET /assignments/my-assignments` (sesudah unwrap)

```json
[
  {
    "id": "a0000000-0000-4000-8000-000000000001",
    "title": "Laporan Pengamatan Struktur Sel Bawang Merah",
    "description": "Lakukan pengamatan mikroskopis pada preparat sel epitel bawang merah.",
    "instructions": "1. Gambarkan struktur sel pada perbesaran 10x.\n2. Beri keterangan dinding sel, membran, sitoplasma, inti.\n3. Kumpulkan dalam PDF atau foto lembar kerja yang jelas.",
    "dueDate": "2026-10-29T15:59:59.000Z",
    "submissionType": "FILE_UPLOAD",
    "maxScore": 100,
    "autoEnrollStudents": true,
    "isActive": true,
    "courseId": "c0000000-0000-4000-8000-000000000001",
    "sessionId": null,
    "academic_year_id": "10000000-0000-4000-8000-000000000001",
    "createdAt": "2026-10-22T01:00:00.000Z",
    "updatedAt": "2026-10-22T01:00:00.000Z",
    "course": { "id": "c0000000-0000-4000-8000-000000000001", "name": "Ilmu Pengetahuan Alam 7A" }
  },
  {
    "id": "a0000000-0000-4000-8000-000000000002",
    "title": "Tugas Latihan Aljabar 1",
    "description": "Latihan menyederhanakan suku sejenis.",
    "instructions": "Kerjakan buku paket halaman 45 nomor 1–10.",
    "dueDate": "2026-10-25T15:59:59.000Z",
    "submissionType": "FILE_UPLOAD",
    "maxScore": 100,
    "autoEnrollStudents": true,
    "isActive": true,
    "courseId": "c0000000-0000-4000-8000-000000000002",
    "sessionId": null,
    "academic_year_id": "10000000-0000-4000-8000-000000000001",
    "createdAt": "2026-10-18T01:00:00.000Z",
    "updatedAt": "2026-10-18T01:00:00.000Z",
    "course": { "id": "c0000000-0000-4000-8000-000000000002", "name": "Matematika 7A" }
  },
  {
    "id": "a0000000-0000-4000-8000-000000000003",
    "title": "Menulis Teks Deskripsi Wisata Lokal",
    "description": "Deskripsikan objek wisata di sekitar tempat tinggalmu.",
    "instructions": "Minimal 3 paragraf dengan ejaan yang benar.",
    "dueDate": "2026-10-31T15:59:59.000Z",
    "submissionType": "BOTH",
    "maxScore": 100,
    "autoEnrollStudents": true,
    "isActive": true,
    "courseId": "c0000000-0000-4000-8000-000000000003",
    "sessionId": null,
    "academic_year_id": "10000000-0000-4000-8000-000000000001",
    "createdAt": "2026-10-20T01:00:00.000Z",
    "updatedAt": "2026-10-20T01:00:00.000Z",
    "course": { "id": "c0000000-0000-4000-8000-000000000003", "name": "Bahasa Indonesia 7A" }
  }
]
```

## 6. `my-submissions.json` — `GET /assignment-submissions/my-submissions` (sesudah unwrap)

```json
[
  {
    "id": "b0000000-0000-4000-8000-000000000001",
    "assignment": {
      "id": "a0000000-0000-4000-8000-000000000001",
      "title": "Laporan Pengamatan Struktur Sel Bawang Merah",
      "dueDate": "2026-10-29T15:59:59.000Z",
      "course": { "id": "c0000000-0000-4000-8000-000000000001", "name": "Ilmu Pengetahuan Alam 7A" }
    },
    "student": { "id": "7f8b9c1d-4e5f-4a7b-8c9d-0e1f2a3b4c5d", "fullName": "Ahmad Farhan Pratama", "email": "farhan@sekolah.sch.id", "nis": "2024001" },
    "submissionDate": null,
    "filePath": null,
    "externalLink": null,
    "submissionText": null,
    "status": "not_submitted",
    "grade": null,
    "feedback": null,
    "remarks": null,
    "createdAt": "2026-10-22T01:00:00.000Z",
    "updatedAt": "2026-10-22T01:00:00.000Z"
  },
  {
    "id": "b0000000-0000-4000-8000-000000000002",
    "assignment": {
      "id": "a0000000-0000-4000-8000-000000000002",
      "title": "Tugas Latihan Aljabar 1",
      "dueDate": "2026-10-25T15:59:59.000Z",
      "course": { "id": "c0000000-0000-4000-8000-000000000002", "name": "Matematika 7A" }
    },
    "student": { "id": "7f8b9c1d-4e5f-4a7b-8c9d-0e1f2a3b4c5d", "fullName": "Ahmad Farhan Pratama", "email": "farhan@sekolah.sch.id", "nis": "2024001" },
    "submissionDate": "2026-10-24T10:30:00.000Z",
    "filePath": "/api/storage/uploads/sekolah/assignments/file-1761301800000-123456789.pdf",
    "externalLink": null,
    "submissionText": "Sudah saya kerjakan di kertas bergaris dan di-scan ke PDF.",
    "status": "graded",
    "grade": 92,
    "feedback": "Langkah penyederhanaan nomor 7 dan 8 sudah tepat.",
    "remarks": null,
    "createdAt": "2026-10-18T01:00:00.000Z",
    "updatedAt": "2026-10-26T02:15:00.000Z"
  },
  {
    "id": "b0000000-0000-4000-8000-000000000003",
    "assignment": {
      "id": "a0000000-0000-4000-8000-000000000003",
      "title": "Menulis Teks Deskripsi Wisata Lokal",
      "dueDate": "2026-10-31T15:59:59.000Z",
      "course": { "id": "c0000000-0000-4000-8000-000000000003", "name": "Bahasa Indonesia 7A" }
    },
    "student": { "id": "7f8b9c1d-4e5f-4a7b-8c9d-0e1f2a3b4c5d", "fullName": "Ahmad Farhan Pratama", "email": "farhan@sekolah.sch.id", "nis": "2024001" },
    "submissionDate": "2026-10-26T12:10:00.000Z",
    "filePath": "/api/storage/uploads/sekolah/assignments/file-1761480600000-987654321.docx",
    "externalLink": null,
    "submissionText": "Saya mengangkat tema keindahan pantai di dekat rumah.",
    "status": "submitted",
    "grade": null,
    "feedback": null,
    "remarks": null,
    "createdAt": "2026-10-20T01:00:00.000Z",
    "updatedAt": "2026-10-26T12:10:00.000Z"
  }
]
```
> Mock ini sengaja menyertakan baris `not_submitted` — begitulah data nyata bila guru membuat tugas dengan auto-enroll. Status ini dihitung sebagai **"Perlu Dikerjakan"**.

---

## 7. `materials.json` — `GET /materials` (sesudah unwrap)

```json
[
  {
    "id": "70000000-0000-4000-8000-000000000001",
    "title": "Pengenalan Bagian dan Cara Kerja Mikroskop Cahaya",
    "description": "Panduan mengoperasikan mikroskop di laboratorium.",
    "status": "COMPLETED",
    "is_active": true,
    "subject_id": "90000000-0000-4000-8000-000000000001",
    "course_id": "c0000000-0000-4000-8000-000000000001",
    "academic_year_id": "10000000-0000-4000-8000-000000000001",
    "created_by": "80000000-0000-4000-8000-000000000001",
    "created_at": "2026-10-01T01:00:00.000Z",
    "updated_at": "2026-10-01T01:00:00.000Z",
    "creator": { "id": "80000000-0000-4000-8000-000000000001", "fullName": "I Ketut Suardana, S.Pd.", "avatarUrl": null },
    "subject": { "id": "90000000-0000-4000-8000-000000000001", "name": "Ilmu Pengetahuan Alam", "code": "IPA" },
    "academic_year": { "id": "10000000-0000-4000-8000-000000000001", "name": "Tahun Ajaran 2026/2027 Semester Ganjil", "start_date": "2026-07-13", "end_date": "2026-12-19", "is_active": true },
    "materialDetails": [
      {
        "id": "d0000000-0000-4000-8000-000000000001",
        "material_id": "70000000-0000-4000-8000-000000000001",
        "content_type": "pdf",
        "title": "Modul Mikroskop Cahaya",
        "description": null,
        "file_path": "uploads/sekolah/materials/modul-mikroskop.pdf",
        "file_url": "/api/material-details/d0000000-0000-4000-8000-000000000001/download",
        "external_url": null,
        "youtube_url": null,
        "youtube_video_id": null,
        "file_size": 2048000,
        "file_type": "application/pdf",
        "order_index": 1,
        "is_active": true,
        "created_at": "2026-10-01T01:00:00.000Z",
        "updated_at": "2026-10-01T01:00:00.000Z"
      }
    ]
  },
  {
    "id": "70000000-0000-4000-8000-000000000002",
    "title": "Video Eksperimen: Difusi dan Osmosis",
    "description": "Simulasi pergerakan zat melalui membran sel kentang.",
    "status": "INCOMPLETE",
    "is_active": true,
    "subject_id": "90000000-0000-4000-8000-000000000001",
    "course_id": null,
    "academic_year_id": null,
    "created_by": "80000000-0000-4000-8000-000000000001",
    "created_at": "2026-10-05T01:00:00.000Z",
    "updated_at": "2026-10-05T01:00:00.000Z",
    "creator": { "id": "80000000-0000-4000-8000-000000000001", "fullName": "I Ketut Suardana, S.Pd.", "avatarUrl": null },
    "subject": { "id": "90000000-0000-4000-8000-000000000001", "name": "Ilmu Pengetahuan Alam", "code": "IPA" },
    "materialDetails": [
      {
        "id": "d0000000-0000-4000-8000-000000000002",
        "material_id": "70000000-0000-4000-8000-000000000002",
        "content_type": "youtube",
        "title": "Difusi & Osmosis",
        "description": null,
        "file_path": null,
        "external_url": null,
        "youtube_url": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
        "youtube_video_id": "XXXXXXXXXXX",
        "file_size": null,
        "file_type": null,
        "order_index": 1,
        "is_active": true,
        "created_at": "2026-10-05T01:00:00.000Z",
        "updated_at": "2026-10-05T01:00:00.000Z"
      }
    ]
  },
  {
    "id": "70000000-0000-4000-8000-000000000003",
    "title": "Modul Ajar Bentuk Aljabar",
    "description": "Ringkasan variabel, koefisien, konstanta.",
    "status": "INCOMPLETE",
    "is_active": true,
    "subject_id": "90000000-0000-4000-8000-000000000002",
    "course_id": "c0000000-0000-4000-8000-000000000002",
    "academic_year_id": "10000000-0000-4000-8000-000000000001",
    "created_by": "80000000-0000-4000-8000-000000000002",
    "created_at": "2026-10-07T01:00:00.000Z",
    "updated_at": "2026-10-07T01:00:00.000Z",
    "creator": { "id": "80000000-0000-4000-8000-000000000002", "fullName": "Ni Made Dewi Astuti, M.Pd.", "avatarUrl": null },
    "subject": { "id": "90000000-0000-4000-8000-000000000002", "name": "Matematika", "code": "MAT" },
    "materialDetails": [
      {
        "id": "d0000000-0000-4000-8000-000000000003",
        "material_id": "70000000-0000-4000-8000-000000000003",
        "content_type": "external_link",
        "title": "Modul Ajar (Tautan)",
        "description": null,
        "file_path": null,
        "external_url": "https://example.org/modul-aljabar",
        "youtube_url": null,
        "youtube_video_id": null,
        "file_size": null,
        "file_type": null,
        "order_index": 1,
        "is_active": true,
        "created_at": "2026-10-07T01:00:00.000Z",
        "updated_at": "2026-10-07T01:00:00.000Z"
      }
    ]
  },
  {
    "id": "70000000-0000-4000-8000-000000000099",
    "title": "Materi Kelas 9: Listrik Statis",
    "description": "Materi kelas lain — HARUS tersaring keluar oleh scoping client.",
    "status": "INCOMPLETE",
    "is_active": true,
    "subject_id": "90000000-0000-4000-8000-000000000099",
    "course_id": "c0000000-0000-4000-8000-000000000099",
    "academic_year_id": "10000000-0000-4000-8000-000000000001",
    "created_by": "80000000-0000-4000-8000-000000000009",
    "created_at": "2026-10-07T01:00:00.000Z",
    "updated_at": "2026-10-07T01:00:00.000Z",
    "creator": { "id": "80000000-0000-4000-8000-000000000009", "fullName": "Guru Lain", "avatarUrl": null },
    "subject": { "id": "90000000-0000-4000-8000-000000000099", "name": "IPA Kelas 9", "code": "IPA9" },
    "materialDetails": []
  }
]
```
> Elemen ke-2 tanpa `file_url` karena `file_path` null (DTO hanya mengisi `file_url` jika `file_path` ada). Elemen terakhir menguji scoping (§5 `modules-spec.md`).

## 8. `materials-progress.json` — `GET /materials/progress/my` (sesudah unwrap)

```json
{
  "70000000-0000-4000-8000-000000000001": "COMPLETED",
  "70000000-0000-4000-8000-000000000002": "IN_PROGRESS"
}
```
> `70000000-…-000000000003` tidak ada di map → dianggap `NOT_STARTED`.

---

## 9. `student-exams.json` — `GET /student-exams/with-status` (sesudah unwrap)

Mencakup setiap state UI (lihat `modules-spec.md` §6).

```json
[
  {
    "id": "40000000-0000-4000-8000-000000000001",
    "title": "Sumatif Tengah Semester IPA",
    "description": "Ujian berbasis komputer bab 1–3",
    "date": "2026-10-28",
    "start_time": "08:00:00",
    "end_time": "09:30:00",
    "duration_minutes": 90,
    "late_submission_allowed_minutes": 0,
    "score_published": false,
    "has_token": true,
    "subject": { "id": "90000000-0000-4000-8000-000000000001", "name": "Ilmu Pengetahuan Alam" },
    "created_by": { "id": "80000000-0000-4000-8000-000000000001", "name": "I Ketut Suardana, S.Pd." },
    "questions": { "total": 3, "multiple_choice": 2, "essay": 1 },
    "session": null,
    "display_status": "active",
    "time_until_start_ms": 0,
    "time_until_end_ms": 3600000
  },
  {
    "id": "40000000-0000-4000-8000-000000000002",
    "title": "Kuis Aljabar",
    "description": null,
    "date": "2026-10-28",
    "start_time": "07:30:00",
    "end_time": "10:00:00",
    "duration_minutes": 30,
    "late_submission_allowed_minutes": 0,
    "score_published": false,
    "has_token": false,
    "subject": { "id": "90000000-0000-4000-8000-000000000002", "name": "Matematika" },
    "created_by": { "id": "80000000-0000-4000-8000-000000000002", "name": "Ni Made Dewi Astuti, M.Pd." },
    "questions": { "total": 10, "multiple_choice": 10, "essay": 0 },
    "session": { "id": "50000000-0000-4000-8000-000000000002", "status": "ongoing", "started_at": "2026-10-28T00:40:00.000Z", "submitted_at": null, "final_score": null, "is_late_submission": false },
    "display_status": "ongoing",
    "time_until_start_ms": 0,
    "time_until_end_ms": 4200000
  },
  {
    "id": "40000000-0000-4000-8000-000000000003",
    "title": "Kuis Bab 1 IPA",
    "description": null,
    "date": "2026-10-20",
    "start_time": "10:00:00",
    "end_time": "11:00:00",
    "duration_minutes": 30,
    "late_submission_allowed_minutes": 0,
    "score_published": true,
    "has_token": false,
    "subject": { "id": "90000000-0000-4000-8000-000000000001", "name": "Ilmu Pengetahuan Alam" },
    "created_by": { "id": "80000000-0000-4000-8000-000000000001", "name": "I Ketut Suardana, S.Pd." },
    "questions": { "total": 10, "multiple_choice": 10, "essay": 0 },
    "session": { "id": "50000000-0000-4000-8000-000000000003", "status": "completed", "started_at": "2026-10-20T02:05:00.000Z", "submitted_at": "2026-10-20T02:30:00.000Z", "final_score": 88, "is_late_submission": false },
    "display_status": "completed",
    "time_until_start_ms": null,
    "time_until_end_ms": null
  },
  {
    "id": "40000000-0000-4000-8000-000000000004",
    "title": "Penilaian Harian Bahasa Indonesia",
    "description": null,
    "date": "2026-11-04",
    "start_time": "09:00:00",
    "end_time": "10:00:00",
    "duration_minutes": 45,
    "late_submission_allowed_minutes": 0,
    "score_published": false,
    "has_token": true,
    "subject": { "id": "90000000-0000-4000-8000-000000000003", "name": "Bahasa Indonesia" },
    "created_by": { "id": "80000000-0000-4000-8000-000000000003", "name": "Drs. Wayan Sudiarta" },
    "questions": { "total": 20, "multiple_choice": 20, "essay": 0 },
    "session": null,
    "display_status": "upcoming",
    "time_until_start_ms": 597600000,
    "time_until_end_ms": 601200000
  }
]
```
> Nilai `time_until_*` & `final_score` ilustratif; null/number sesuai DTO `ExamWithStatusResponseDto`.

## 10. `exam-questions.json` — `GET /student-exams/:id/questions` (sesudah unwrap)

```json
{
  "exam": { "id": "40000000-0000-4000-8000-000000000001", "title": "Sumatif Tengah Semester IPA", "duration_minutes": 90 },
  "session": { "id": "50000000-0000-4000-8000-000000000001", "status": "ongoing", "started_at": "2026-10-28T00:05:00.000Z", "submitted_at": null },
  "questions": [
    {
      "id": "60000000-0000-4000-8000-000000000001",
      "exam_id": "40000000-0000-4000-8000-000000000001",
      "type": "multiple_choice",
      "text": "Bagian mikroskop untuk mengatur fokus secara cepat dan kasar adalah...",
      "image_url": null,
      "options": [
        { "id": "a", "text": "Makrometer (pemutar kasar)" },
        { "id": "b", "text": "Mikrometer (pemutar halus)" },
        { "id": "c", "text": "Revolver lensa" },
        { "id": "d", "text": "Kondensor" }
      ],
      "weight": 40,
      "order": 1,
      "created_at": "2026-10-20T01:00:00.000Z",
      "updated_at": "2026-10-20T01:00:00.000Z",
      "student_answer": "a",
      "is_flagged": false
    },
    {
      "id": "60000000-0000-4000-8000-000000000002",
      "exam_id": "40000000-0000-4000-8000-000000000001",
      "type": "multiple_choice",
      "text": "Organel yang hanya ada pada sel tumbuhan dan berperan dalam fotosintesis adalah...",
      "image_url": null,
      "options": ["Sentriol", "Kloroplas", "Lisosom", "Mitokondria"],
      "weight": 40,
      "order": 2,
      "created_at": "2026-10-20T01:00:00.000Z",
      "updated_at": "2026-10-20T01:00:00.000Z",
      "student_answer": null,
      "is_flagged": true
    },
    {
      "id": "60000000-0000-4000-8000-000000000003",
      "exam_id": "40000000-0000-4000-8000-000000000001",
      "type": "essay",
      "text": "Jelaskan perbedaan sel hewan dan sel tumbuhan!",
      "image_url": null,
      "options": [],
      "weight": 20,
      "order": 3,
      "created_at": "2026-10-20T01:00:00.000Z",
      "updated_at": "2026-10-20T01:00:00.000Z",
      "student_answer": null,
      "is_flagged": false
    }
  ]
}
```
> Soal ke-2 sengaja memakai `options` berupa **array string** (jsonb bebas) untuk menguji fallback nilai jawaban `a/b/c/d` berdasarkan indeks.

## 11. Respons Mutasi (untuk adapter mock)

| Request | Mock respons (sesudah unwrap) |
| :--- | :--- |
| `POST /student-exams/:id/start` | objek sesi `{ "id": "50000000-…", "exam_id": "40000000-…", "student_id": "7f8b9c1d-…", "status": "ongoing", "started_at": "ISO", "submitted_at": null, "final_score": null, "is_late_submission": false }` |
| `PATCH /student-exams/:id/draft-sync` | `{ "success": true }` |
| `POST /student-exams/:id/submit` | `{ "message": "Jawaban ujian berhasil dikirim." }` |
| `POST /assignment-submissions` / `PATCH /assignment-submissions/:id` | objek seperti elemen `my-submissions.json` dengan `status` `submitted` |
| `POST /materials/:id/progress` | `{ "id": "0a000000-…", "student_id": "7f8b9c1d-…", "material_id": "70000000-…", "status": "IN_PROGRESS", "last_accessed_at": "ISO", "created_at": "ISO", "updated_at": "ISO" }` |
| `PATCH /materials/:id/toggle-completion` | `{ "materialId": "70000000-…", "status": "COMPLETED" }` |

Mock error yang wajib bisa disimulasikan: `401 Token ujian tidak valid`, `400 Submission already exists for this assignment`, `429`, network error (offline).
