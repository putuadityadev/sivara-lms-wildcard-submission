# Sivara LMS — AI Agent Development Guide (SKILL.md)

> **Role**: Senior Front-End Architect & Engineer for Sivara LMS  
> **Target Audience**: Guru, Siswa, Kepala Sekolah, & Admin SMP di Indonesia  
> **Tech Stack**: React 19 + MUI 6 + Vite + SWR  
> **Multi-Role Support**: Teacher, Student, Principal, Admin  
> **Language Rule**: UI text = Bahasa Indonesia | Code = English  

---

## 0. MANDATORY: Self-Correction Protocol & Past UI/UX Mistakes (WAJIB DIPELAJARI & DIPATUHI)

> **CRITICAL AGENT DIRECTIVE**: 
> Before proposing, designing, or coding ANY UI component or page, the agent **MUST** cross-check against this self-correction catalog. The agent must continuously study its own past mistakes, never repeat them, and iterate with discipline.

### Catalog of Past Mistakes Corrected by User (Anti-Patterns to Avoid)

#### 1. Overloading the Top Screen & Pushing Core Content Below the Fold
* **Past Mistake**: Placing huge metric cards, heavy decorative banners, or 4-box statistics at the very top, forcing the user to scroll down half a screen to see the primary work table or content.
* **Mandatory Rule**: Keep top header slim and compact. The primary operational view (table, list, schedule) **MUST be immediately visible above the fold** on initial page load. Place secondary metric cards underneath or tucked into compact rows.

#### 2. Typographic Inflation & Bold Overload
* **Past Mistake**: Setting every title, label, table cell, chip, and badge to `fontWeight: 700` or `800`. This causes severe visual fatigue and eliminates visual hierarchy.
* **Mandatory Rule**: 
  - Maximum `fontWeight: 600` for primary row titles and entity names.
  - Body copy and descriptions must use `fontWeight: 500` or `400`.
  - Muted secondary metadata must use `grey.500` or `text.secondary` (e.g. subject, NIP, class name).
  - Badges and chips must use soft pastel fills with medium font weights.

#### 3. Missing the "Sekat-Sekat" Table Pattern (Clean Separated Columns)
* **Past Mistake**: Building flat, unorganized tables without column separation or relying on generic default borders.
* **Mandatory Rule**: Adopt the proven table pattern from `src/views/teacher/dashboard/ScheduleTableCard.jsx`:
  - `TableHead` with `bgcolor: 'grey.50'` and `borderBottom: 1px solid grey[300]`.
  - Clear vertical dividers between columns: `th:not(:last-of-type)` and `td:not(:last-of-type)` must have `borderRight: 1px solid grey[200]`.
  - Subtle hover feedback (`&:hover: { bgcolor: 'grey.50' }`).
  - Clean, minimal action buttons (e.g. outline `Buka ... →` and small icon buttons).

#### 4. "AI Slop" Plain Text Dumps on Detail Pages (Raw Grey Box Anti-Pattern)
* **Past Mistake**: Creating detail pages consisting of multiple vertically stacked `<Paper sx={{ bgcolor: 'grey.50', p: 2 }}>` containers with walls of raw unformatted text. This looks chaotic ("amburadul"), lazy, and unreadable.
* **Mandatory Rule**: Replace text dumps with creative, domain-tailored visual components:
  - **Verification Checklist Matrices**: Clean cards with distinct status badges (`✓ Terverifikasi`, `✓ Sesuai`, `✓ Tersedia`).
  - **Visual Rating Indicators**: Rating dots (e.g. `● ● ● ○ 3/4`) instead of plain raw numbers.
  - **Quotation Cards**: Dedicated quote containers with quote icons for factual notes/observations.
  - **Direct Action File Cards**: Clean PDF/DOCX preview and download cards; clickable photo lightboxes.
  - **True Vertical Timelines**: Chronological coaching/session logs must use connected vertical lines, colored node dots, and date badges—NEVER raw text lists.
  - **Themed Complementary Cards**: Side-by-side contrast (e.g. Strengths in emerald green vs. Action Plans/RTL in soft violet).

#### 5. Buzzwords & Technical Code Clutter in Titles
* **Past Mistake**: Putting technical codes (e.g. subject code `IPA-001`), database IDs, or UX buzzwords ("User Journey", "Flow UI UX") into user-facing titles.
* **Mandatory Rule**: Titles must be concise, natural, and human-readable (e.g., "Supervisi Akademik Guru"). Remove internal jargon and technical IDs from titles.

#### 6. Missing Empty States
* **Past Mistake**: Rendering empty whitespace when a search, filter, or table returns zero items.
* **Mandatory Rule**: Always implement an empty state card with dashed light border, a relevant icon/illustration, and friendly Indonesian guidance text.

#### 7. Missing Imports & Build Slippages
* **Past Mistake**: Using MUI components (like `Typography`, `Grid`, `Stack`) without importing them, causing runtime `ReferenceError`.
* **Mandatory Rule**: Always run `npm run build` and perform browser verification before marking any task complete.

#### 8. Early Over-Engineering
* **Past Mistake**: Building complex, deep auxiliary logic before the core UI/UX concept is approved.
* **Mandatory Rule**: "Lebih Simple, Lebih Baik". Solidify layout, visual hierarchy, and user experience first.

#### 9. Double Header & Fragmented Action Buttons (Header Ganda & Tersebar)
* **Past Mistake**: Menampilkan header card di atas (berisi judul + status), lalu di bawahnya pada konten utama meletakkan card kedua (misal: "Daftar Butir Pertanyaan") yang berisi judul dan tombol aksi serupa. Hal ini membuang ruang vertikal dan membuat UI terasa berat/berulang.
* **Mandatory Rule**: 
  - Satukan seluruh tombol kontrol pada satu baris **Command Action Bar** di atas (full tombol berjejer rapi: tombol buat/import di kiri, tombol simpan/batal di kanan).
  - Hapus card header kedua. Area kerja utama (kolom kiri) **harus langsung dimulai dari konten inti / butir item #1**.

#### 10. Unbalanced Layout & Missing Sticky Sidebar (Informasi Jadwal Tersebar)
* **Past Mistake**: Menyebarkan informasi dasar (Mata Pelajaran, Tanggal, Jam, KKM, Rombel) ke dalam tab terpisah atau banner horizontal besar di tengah area kerja.
* **Mandatory Rule**: 
  - Gunakan **Layout Workbench 2-Kolom** (Kolom Kiri ~70% kanvas pengisian, Kolom Kanan ~30% sticky sidebar).
  - Letakkan seluruh metadata & jadwal pada **Card 1 di sidebar kanan atas** lengkap dengan tombol *"Ubah Info & Jadwal"*.
  - Di bawahnya letakkan **Card 2 (Ringkasan Bobot / Nilai dengan Gauge 100 Poin + Tombol Bagi Rata)** dan **Card 3 (Palet Navigasi Interaktif 1..N)**.

#### 11. Overcrowding Tabs Instead of Progressive Wizard Modals
* **Past Mistake**: Menaruh puluhan field formulir pengaturan (jadwal, kalender, durasi, rombel, instruksi) ke dalam Tab 0 di lembar kerja authoring sehingga guru terdistraksi saat menyusun soal.
* **Mandatory Rule**: Pisahkan setup awal ke dalam modal wizard progresif 3-langkah terpisah (`CreateExamWizardModal`), dan gunakan kembali modal tersebut saat guru mengklik tombol *"Ubah Info & Jadwal"*.

#### 12. Non-Standard Time Pickers & Duration Spinners (Unfriendly UX)
* **Past Mistake**: Menggunakan format waktu 12-jam AM/PM atau mengandalkan number input bawaan browser dengan spinner panah kecil `[^v]`.
* **Mandatory Rule**: 
  - Waktu harus selalu dalam format **24 Jam** (misal: `08:00 - 09:30 WITA`).
  - Durasi menggunakan pill cepat (hingga 90 menit) dilengkapi tombol +/- mikro-stepper (step 5 menit) tanpa spinner bawaan browser.

---

## 1. Project Goals & Multi-Role Architecture

**Core Philosophy: "Lebih Simple, Lebih Baik" (Simpler is Better).**
- **STRICT MVP BOUNDARIES (NO OVER-ENGINEERING):** Do not invent or add features outside of explicit requirements. Focus on clean domain flows.
- **Multi-Role Separation**: The codebase is architected cleanly by role:
  - **Guru (`teacher`)**: Complete prototype (Beranda, Kelas, Absensi, Tugas, Materi, Ujian CBT).
  - **Siswa (`student`)**: Beranda Belajar, Jadwal & Kelas, Tugas Siswa, Modul Pelajaran, Ujian Online, Nilai & Rapor.
  - **Kepala Sekolah (`principal`)**: Dashboard Eksekutif, Supervisi Guru, Monitoring KBM, Laporan Sekolah.
  - **Administrator (`admin`)**: Dashboard Admin, Manajemen Pengguna, Akademik & Mapel, Pengaturan Sekolah.
- **Multi-Tenancy Preparation**: Frontend is designed to run seamlessly on localhost during development and will connect to a NestJS multi-tenant backend in production (subdomain routing: `[sekolah].sivara.id`).

---

## 2. Design System Reference

**Always refer to `DESIGN.md` before writing any UI code.**

### Color Rules (60-30-10)
- **60% White** — Canvas background, card surfaces, content areas (`#ffffff`)
- **30% Deep Purple `#673ab7`** — Primary CTA, sidebar active, header icons, headings
- **10% Orange `#ff6b35`** — Accent highlights, badges, promo elements only

### Critical Color Facts
- `primary` and `secondary` theme tokens are **identical** (both `#673ab7`). This is intentional — never change `secondary` to a different color.
- Role Badges:
  - Teacher: `primary` (Deep Purple)
  - Student: `success` (Emerald Green)
  - Principal: `warning` / `orange` (Warm Orange)
  - Admin: `secondary` (Deep Purple)

### Typography
- **Only Poppins** — weights 300, 400, 500, 600, 700, 800.
- Buttons: `textTransform: 'none'`, weight 600, rounded tipis (`borderRadius: '8px'`), centralized via `src/themes/overrides/Button.jsx`.

### Component Overrides & Form Suite
- Centralized Buttons: `src/themes/overrides/Button.jsx` (`borderRadius: 8px`, `padding: 10px 22px`).
- Centralized Inputs: `src/themes/overrides/OutlinedInput.jsx` (`borderRadius: 8px`, `padding: 12px 14px`).
- **Form System Suite (MANDATORY)**: `src/ui-component/extended/Form/` (`Form`, `FormRow`, `FormField`, `FormFileUpload`, `FormActions`).
  - ALWAYS use `FormField` with standard default `size="medium"` (as in Teacher's `MaterialFormModal.jsx` / create materi).
  - NEVER use ad-hoc raw `<TextField size="small">` or custom inputs in settings or admin forms.

### Iconography & Illustrations (NO AI SLOP)
- **NO Generic AI Slop Title Icons**: Never place generic icons in little colored squares (e.g. lightning bolt `IconBolt`, generic checklist icons) beside card headers/titles.
- **Sivara Bespoke Illustrations**: For metric summaries, statuses, and operational banners, use the official Sivara SVG illustrations from `src/ui-component/illustrations/MetricIllustrations.jsx`:
  - `StudentIllustration`: For student directory & civitas
  - `AttendanceIllustration`: For attendance & homeroom/wali kelas
  - `BookIllustration`: For curriculum, subjects & classes
  - `TaskIllustration`: For KBM teacher plotting & operational tasks
  - `ExamIllustration`: For CBT & evaluations
- For card titles, prioritize clean, confident typography (`Typography variant="h3"` / `h4`) with chips or subtle action links.

## 3. Code Standards & Directory Structure

```
src/
├── views/                  # Role-based page views
│   ├── teacher/            # Guru views (dashboard, classes, attendance, assignments, materials, exams)
│   ├── student/            # Siswa views (dashboard, classes, assignments, materials, exams, grades)
│   ├── principal/          # Kepsek views (dashboard, teachers, classes, reports)
│   ├── admin/              # Admin views (dashboard, users, academic, settings)
│   ├── profile/            # Shared adaptive profile view
│   └── pages/              # Authentication (Login with 1-click dev role switch)
├── ui-component/           # Shared reusable UI components
│   ├── cards/              # MainCard, RolePlaceholderCard, MetricSegmentBar, ClassGrid
│   ├── extended/           # Modal, DetailBreadcrumb, Alert, AnimateButton, Form Suite
│   └── illustrations/      # SVG Illustrations (NoScheduleIllustration, MetricIllustrations)
├── layout/                 # Shells (MainLayout, Header, Sidebar MenuList with dynamic role menu)
├── menu-items/             # Role menu registries (teacherMenu, studentMenu, principalMenu, adminMenu)
├── contexts/               # AuthContext (Multi-role state), ConfigContext
├── routes/                 # Multi-role routing & RoleHomeDispatcher
├── themes/                 # MUI 6 Theme configuration & component overrides
├── hooks/                  # useAuth, useConfig, useLocalStorage
└── api/                    # SWR-based API hooks
```

---

## 4. Multi-Role Testing & Development Workflow

### Fast 1-Click Role Login (Localhost / Dev Mode)
- Access `/login` in development.
- Click any role pill (Guru, Siswa, Kepala Sekolah, Admin) to immediately authenticate and navigate to that role's portal.
- Alternatively, use the top header profile dropdown to switch active roles on the fly.

### Adding New Role Features
1. Create the page view under `src/views/[role]/[feature]/index.jsx`.
2. Register the route in `src/routes/MainRoutes.jsx`.
3. Add the menu item in `src/menu-items/[role]Menu.js`.
4. Wrap data tables or creation modals using the standard `<Modal>` and `<Form>` suite.

---

## 5. Bahasa Indonesia UI Guidelines

- All user-facing text must be in **Bahasa Indonesia**.
- All code, symbols, and comments must be in **English**.
- Professional, welcoming, and intuitive for Indonesian educational institutions.
