## Overview

Sivara LMS Design System is built upon a clean, modern, and highly functional multi-role dashboard architecture. The core philosophy revolves around the **60-30-10 color rule**, creating an interface that is calming for long learning sessions, yet structurally clear, engaging, and scalable across educational roles.

The design relies on a pure white canvas, grounded by a consistent, unified Deep Purple across all layout structural elements (Sidebar, Header, active states), and accented by a vibrant Orange for critical highlights.

The typography is driven entirely by **Poppins**, leveraging its geometric, friendly, but professional characteristics across a wide range of weights to establish hierarchy without unnecessary color shifts.

**Key Characteristics:**
- **60-30-10 Color Composition**: 60% White Canvas, 30% Deep Purple (Structural & Primary), 10% Orange (Accent).
- **Unified Purple Layout**: Both `primary` and `secondary` theme tokens resolve to the exact same Deep Purple (`#673ab7`). This ensures that layout components (Sidebar backgrounds, Header icons, active menu items) and primary CTAs remain perfectly consistent without color clashing.
- **Poppins Exclusive**: The entire application relies exclusively on the `Poppins` font family (weights 300 through 800) for a unified voice.
- **Rounded Tipis Buttons & Soft Cards**: All actions use modern subtle rounded buttons (`borderRadius: 8px`, small `6px`) centrally managed via `src/themes/overrides/Button.jsx`. Dashboard cards are soft and friendly (`borderRadius: 16px` to `24px`), while structural inputs are tighter (`borderRadius: 8px`).
- **Multi-Role Architecture**: Clear separation of views, navigation menus, and authorization across 4 distinct user roles: **Guru (Teacher)**, **Siswa (Student)**, **Kepala Sekolah (Principal)**, and **Administrator (Admin)**.

---

## Multi-Role Architecture

Sivara LMS supports 4 distinct user roles with dynamic menus, routing, and contextual headers:

| Role | Role Label | Primary Scope & Views | Theme Badge Tone |
| :--- | :--- | :--- | :--- |
| **`teacher`** | Guru / Pendidik | Beranda, Kelas Saya, Presensi Siswa, Tugas & Penilaian, Materi Ajar, Ujian CBT. | `primary` (Deep Purple) |
| **`student`** | Siswa / Murid | Beranda Belajar, Jadwal & Kelas, Tugas Siswa, Modul Pelajaran, Ujian Online, Nilai & Rapor. | `success` (Emerald Green) |
| **`principal`** | Kepala Sekolah | Dashboard Eksekutif, Supervisi Kinerja Guru, Monitoring KBM Rombel, Laporan Mutu Sekolah. | `warning` / `orange` (Warm Orange) |
| **`admin`** | Super Admin | Dashboard Admin, Manajemen Pengguna & Hak Akses, Akademik/Rombel/Mapel, Pengaturan Sekolah. | `secondary` (Deep Purple) |

### Role Navigation & Switching (Dev Mode)
- **Dynamic Menu List**: `src/layout/MainLayout/MenuList/index.jsx` automatically consumes `useAuth()` to render role-specific menu items (`teacherMenu.js`, `studentMenu.js`, `principalMenu.js`, `adminMenu.js`).
- **Header Role Tag**: The top navbar dynamically displays an active portal badge (e.g., `Portal Guru`, `Portal Siswa`, `Portal Kepala Sekolah`, `Portal Administrator`).
- **1-Click Dev Fast Login**: On `/login` in local development (`import.meta.env.DEV`), quick role selector pills allow instantaneous switching between roles and automated routing to the respective role dashboard.
- **Profile Menu Switcher**: The user profile dropdown contains a quick role switcher in development mode to test multi-role workflows without re-logging.

---

## Colors

The color palette is strictly governed to maintain the 60-30-10 balance. 

### Brand & Core (The 60% and 30%)
- **Canvas / Paper (60%)** (`{colors.paper}`): `#ffffff`. The default page background and the body of every card. Ensures maximum readability for learning content.
- **Deep Purple (30%)** (`{colors.primary}` & `{colors.secondary}`): `#673ab7`. The system backbone. Drives every primary CTA, active Sidebar menu item, Header hamburger icons, and major headings. By making `primary` and `secondary` identical, the LMS avoids visual fragmentation.
  - Light variants (`#ede7f6`, `#b39ddb`) are used for hover states and active backgrounds.
  - Dark variants (`#5e35b1`, `#4527a0`) are used for pressed states and contrast.

### Accent (The 10%)
- **Sivara Orange** (`{colors.orange.main}`): `#ff6b35`. A warm, energetic, and vibrant orange. Used strictly as a 10% accent. Applies to "Total Earning" metric cards, warning badges, new course highlights, and promotional CTAs. Should never dominate a viewport.

### Semantic & Surface
- **Success Green** (`{colors.success.main}`): `#43a047`. A natural, readable green for completion badges, success toasts, and correct quiz answers.
- **Error Red** (`{colors.error.main}`): `#e53935`. For destructive actions or failed validations.
- **Hairline / Borders** (`{colors.grey200}`): `#e3e8ef`. Subtle 1px borders for inputs, dividers, and table rows.
- **Text Ink** (`{colors.grey700}`): `#364152`. Default body copy.
- **Text Heading** (`{colors.grey900}`): `#121926`. High contrast text for major titles.
- **Text Muted** (`{colors.grey500}`): `#697586`. For captions, secondary info, and breadcrumbs.

---

## Typography

### Font Family
- **Poppins** — Sivara's exclusive variable typeface; fallback stack `SF Pro Display, system-ui, helvetica`. 

### Hierarchy

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| `h1` | 34px (2.125rem) | 700 | 1.10 | -0.02em | Hero dashboard titles, welcome banners |
| `h2` | 28px (1.75rem) | 700 | 1.15 | -0.015em | Section opener headlines |
| `h3` | 22px (1.375rem) | 600 | 1.30 | -0.01em | Major card titles, course titles |
| `h4` | 18px (1.125rem) | 600 | 1.40 | -0.005em | Sub-card titles, widget headers |
| `subtitle1` | 14px (0.875rem) | 500 | 1.45 | 0 | Emphasized body text, active menu labels |
| `subtitle2` | 12px (0.75rem) | 400 | 1.50 | 0 | Secondary subtitle / metadata labels |
| `body1` | 14px (0.875rem) | 400 | 1.45 | 0 | Default body reading text |
| `body2` | 13px (0.8125rem) | 400 | 1.50 | 0 | Smaller list items, secondary text |
| `button` | 14px (0.875rem) | 500 | 1.40 | 0 | All pill buttons, no uppercase transform |
| `caption` | 12px (0.75rem) | 400 | 1.00 | +0.06em | Meta information, timestamps, tags |
| `overline` | 11px (0.6875rem) | 500 | 1.30 | +0.10em | Category tags, uppercase badges |

---

## Layout & Components

### Border Radius Scale

| Token | Value | Component Use |
|---|---|---|
| `{rounded.sm}` | 6px | Small buttons, chips, micro tags |
| `{rounded.md}` | 8px | Standard buttons, Form inputs, structural UI borders, dropdown menus |
| `{rounded.lg}` | 16px - 24px | Dashboard cards, metric widgets, modal dialogs |
| `{rounded.full}` | 50% | Avatars, circular indicators |

### Component Overrides

**Buttons (Centrally in `src/themes/overrides/Button.jsx`):**
- All `MuiButton` components have shadows disabled by default (`disableElevation: true`).
- `borderRadius: 8px` (small: `6px`, large: `10px`) enforces clean, modern rounded tipis.
- `minHeight: 42px` (small: `34px`, large: `48px`).
- Padding is centrally configured in theme overrides for pure DRY component reuse.

**Inputs (Centrally in `src/themes/overrides/OutlinedInput.jsx`):**
- All `MuiOutlinedInput` components are strictly overridden to `borderRadius: 8px`.
- Input paddings are calibrated to `12px 14px` for a comfortable, non-cramped typing experience.
- Focus borders use the unified Deep Purple (`primary.main`).

**Layout Chrome (Sidebar & Header):**
- **Sidebar:** Active items inherit `secondary.light` (Purple tint) for backgrounds and `secondary.dark` (Deep Purple) for text/icons.
- **Header:** Hamburger toggle and notification icons sit on `secondary.light` avatars and turn `secondary.dark` on hover.

---

## Form System Suite (`src/ui-component/extended/Form/`)

The Sivara Form Suite standardizes all dialog forms, modals, creation sheets, and complex inputs across the LMS:

1. **`Form`**: Container form element handling spacing and `onSubmit`.
2. **`FormRow`**: Responsive 2-column (`sm={6}`) or 3-column grid row for input fields.
3. **`FormField`**: High-level wrapper with integrated label, required asterisk, helper text, and error states.
4. **`FormFileUpload`**: Unified drag & dropzone file uploader with file type badges and clear action.
5. **`FormActions`**: Action button container anchored to bottom right with cancel and submit buttons.
6. **`FormSectionTitle`**: Clean editorial section dividers for multi-step / long modal forms.

---

## Premium UX & Micro-Interaction Patterns

### 1. Sticky Elements & The Reflow Placeholder
When designing a sticky header or sticky toolbar that changes layout to save vertical space:
* **The Solution**: Always wrap the sticky component in a parent `Box` wrapper acting as a **layout placeholder** with matching `minHeight`. This reserves the space in the document flow, preventing flickering.

### 2. Animated Inline SVGs for Empty States
Empty states must never look boring or use heavy, uncustomizable static PNGs/GIFs:
* **Directory**: Save all custom empty state graphics in `src/ui-component/illustrations/`.
* **Theme-Awareness**: Write illustrations as inline React SVG components that dynamically consume `theme.palette.primary.main` (purple), `theme.palette.orange.main` (orange), and `theme.palette.primary.light` (soft violet background).

### 3. Detail Page Navigation & Breadcrumb Standard (`DetailBreadcrumb`)
* Every detail/sub-view (e.g., Detail Kelas, Detail Tugas, Detail Materi, Detail Ujian) must include a unified, slim white banner card at the top using `<DetailBreadcrumb />`.
* **Visual Architecture**:
  - Slim White Card container (`bgcolor: 'background.paper'`, `borderRadius: ${borderRadius}px`, `border: 1px solid grey[200]`, `px: 2, py: 0.85`, `minHeight: 46px`, `mb: 2`).
  - **Left**: Interactive back button with gentle hover translation (`translateX(-2px)`) and purple background highlight (`primary.light`), followed by `/` divider and the active detail title in bold (`subtitle1`, weight 700, `grey.900`).
  - **Zero Right-Side Redundancy**: No duplicate right-side breadcrumb trails.
