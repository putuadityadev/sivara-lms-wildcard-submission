# SIVARA LMS BACKEND — ARCHITECTURE & AGENT GUIDE

> **Documentation Version**: 2.0 (Post-Refactor 2026-09-07)  
> **Target Audience**: AI Agents & Senior Developers developing or refactoring `sivara-backend`.

---

## 1. System Architecture Overview

Sivara Backend is a multi-tenant Learning Management System (LMS) built with **NestJS**, **TypeORM**, and **PostgreSQL**.

### 1.1 Multi-Tenant Isolation
- **Central Database**: Manages tenant metadata, superadmins, and global audit logs (`tenants`, `super_admins`, `audit_logs`).
- **Tenant Databases**: Each school has an isolated PostgreSQL database (e.g. `sivara_tenant_spensixkita`).
- **Tenant Context**: Injected via request header `X-Tenant-Id: <tenant-slug>`.
- **Tenant Repositories**: Must use `@InjectTenantRepository(Entity)` in request-scoped services (`@Injectable({ scope: Scope.REQUEST })`).

---

## 2. Core Domain Models & Conventions

### 2.1 Single Truth Identity
- **Primary Identity**: `users` table (`users.id` UUID).
- **Extension Tables (1:1 with users.id)**:
  - `teacher_profiles` (Primary key is `user_id` which equals `users.id`). Contains employee number, department, specialization, etc.
  - `student_profiles` (Primary key is `user_id` which equals `users.id`). Contains grade, enrollment status, birth date, etc.
- **Foreign Key Convention**: All domain entities reference `users.id` directly:
  - `courses.teacher_id` -> `users.id`
  - `supervisions.teacher_id` -> `users.id`
  - `supervisions.principal_id` -> `users.id`
  - `lesson_plans.teacher_id` -> `users.id`
  - `materials.created_by` -> `users.id`
  - `assignments.created_by` -> `users.id`
  - `assignment_submissions.student_id` -> `users.id`
  - `live_course_attendances.student_id` -> `users.id`
  - `exams.created_by_id` -> `users.id`

### 2.2 Course, Routine Schedules & Per-Meeting Sessions
The academic schedule has a clean two-tier architecture:
1. **`course_schedules` (Routine Timetable)**:
   - Routine weekly slots (e.g. `PJOK Kelas 7A` every `MONDAY 07:30 - 09:00` in `Lapangan`).
   - Standard columns: `day_of_week`, `start_time`, `end_time`, `room`, `is_active`.
2. **`course_sessions` (Timeline Meetings)**:
   - Represents an actual meeting (e.g. Session 1 on `2026-09-07`).
   - Columns: `course_id`, `session_number`, `title`, `topic`, `date`, `start_time`, `end_time`, `room`, `status` (`PLANNED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `RESCHEDULED`).
   - Auto-generated via timeline generator or created dynamically.

### 2.3 Session-Bound Attendance
- Table: `live_course_attendances` (aliased to `Attendance` in TypeORM).
- Key Foreign Keys: `session_id` (`course_sessions.id`) and `student_id` (`users.id`).
- Constraint: Unique `(session_id, student_id)`.
- Statuses: `PRESENT`, `ABSENT`, `LATE`, `EXCUSED`.
- Endpoints:
  - `GET /api/courses/:courseId/sessions/:sessionId/attendance`
  - `POST /api/courses/:courseId/sessions/:sessionId/attendance/bulk`
  - `GET /api/courses/:courseId/attendance-summary`

### 2.4 Materials (Course-Scoped & Global)
- Table: `materials`.
- Ownership: `created_by` (`users.id`).
- Scoping: `course_id` (nullable). If `null`, material is a global subject-level material.
- Session Linking: Junction table `session_materials` connects `course_sessions` and `materials`.
- Endpoints:
  - `GET /api/courses/:courseId/materials` (returns course materials + global subject materials)
  - `POST /api/courses/:courseId/sessions/:sessionId/materials`
  - `DELETE /api/courses/:courseId/sessions/:sessionId/materials/:materialId`

### 2.5 Assignments & Auto-Enrollment
- Table: `assignments` & `assignment_submissions`.
- Columns: `snake_case` in DB (`session_id`, `course_id`, `max_score`, `due_date`, `created_by`).
- Session Link: Optional `session_id` FK.
- Auto-Enrollment: Creating an assignment automatically enrolls all active students in the course with status `not_submitted`.
- Grading Audit: `score`, `graded_at`, `graded_by` (`users.id`).
- Cascade: `ON DELETE CASCADE` configured on foreign keys and handled in `AssignmentService.remove`.

### 2.6 Exams
- Table: `exams` & `exam_sessions`.
- Columns: `snake_case` in DB (`session_id`, `course_id`, `subject_id`, `created_by_id`, `academic_year_id`).
- Enums: Standardized to `UPPER_SNAKE_CASE` (`DRAFT`, `PUBLISHED`, `COMPLETED`).
- Session Link: Optional `session_id` FK for session quizzes.

### 2.7 Unified Dashboards
- Module: `DashboardModule` (`/api/dashboard`).
- Endpoints:
  - `GET /api/dashboard/teacher`: Teacher info, courses count, total students (from courses, not homeroom), KBM session stats, today's schedule with live status, recent courses.
  - `GET /api/dashboard/student`: Student info, class, attendance rate, pending assignments count, today's schedule, upcoming deadlines, recent grades.
  - `GET /api/dashboard/principal`: School overview counts, KBM progress completion rate, supervision metrics, teacher performance list.

---

## 3. Strict Development Rules

1. **Standardized Response Envelope**:
   All HTTP responses are automatically enveloped by `TransformInterceptor`:
   ```json
   {
     "success": true,
     "message": "Request successful",
     "data": { ... },
     "timestamp": "2026-09-07T04:46:48.260Z",
     "statusCode": 200
   }
   ```
   Do NOT manually wrap `{ success: true, data: ... }` inside controllers; return the data directly.

2. **Column Naming vs TypeORM Properties**:
   - Database columns MUST be `snake_case`.
   - TypeORM entity properties should have `@Column({ name: 'snake_case_col' }) camelCaseProp: string;`.
   - Provide getter/setter aliases for compatibility where needed.

3. **TypeORM `@Index` Rule**:
   - In `@Index([...])` decorators, ALWAYS pass TypeScript entity property names (e.g. `@Index(['courseId'])` or `@Index(['studentId', 'assignmentId'])`), NEVER raw database column names. Passing database column names causes TypeORM initialization failure.

4. **No `extends BaseEntity`**:
   - Do NOT use the Active Record pattern (`extends BaseEntity`).
   - Use Repository pattern via `@InjectTenantRepository(Entity)`.

5. **Tenant Scoping**:
   - All domain services must be `@Injectable({ scope: Scope.REQUEST })`.
   - In controllers, guard with `TenantGuard` and pass `X-Tenant-Id` header.

---

## 4. Useful Scripts & Reference Commands

- **Start Dev Server**: `npm run start:dev` (runs on port 3001)
- **Production Build**: `npm run build`
- **Database Port**: Local PostgreSQL is on port `5434`, credentials `postgres:root`.
- **Tenant DB**: `sivara_tenant_spensixkita`.
