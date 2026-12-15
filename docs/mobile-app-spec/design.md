# SIVARA LMS — Mobile Design System (Student App)
## Token & Aturan Visual untuk Paritas 1:1 dengan Web Student Portal

> **Sumber**: `sivara-frontend/src/themes/theme/default.js`, `src/themes/typography.jsx`, `src/config.js`, `src/index.jsx`, `src/views/student/components/*`, `src/ui-component/illustrations/*`.
> **Prinsip** (`sivara-frontend/AGENTS.md`): "Lebih Simple, Lebih Baik", tanpa bold berlebihan, setiap list punya empty state, konten utama terlihat tanpa scroll.
> **Detail piksel per komponen** ada di `modules-spec.md`; dokumen ini berisi token & aturan konversi.

---

## 1. Aturan Konversi Web (MUI) → React Native

| MUI (web) | React Native | Contoh |
| :--- | :--- | :--- |
| Spacing `p: n` | `n × 8` px | `p: 2.25` → `18` |
| `rem` | `× 16` px (MUI default `htmlFontSize` 16) | `0.82rem` → `13.12` → bulatkan **13** |
| `borderRadius: '16px'` | `borderRadius: 16` | |
| `boxShadow: '0 8px 24px rgba(103,58,183,0.22)'` | iOS: `shadowColor/Offset/Opacity/Radius`; Android: `elevation` (warna bayangan tidak bisa custom di Android < API 28) | lihat §4 |
| `backdropFilter: blur()` | `expo-blur` `BlurView` (iOS), latar semi-opaque solid di Android | header & tab bar |
| `fontWeight: 600` + Poppins | **`fontFamily: 'Poppins_600SemiBold'`** (jangan mengandalkan `fontWeight` dengan custom font — tidak konsisten di Android) | §3 |
| `'&:active': { transform: 'scale(0.98)' }` | `Pressable` + `style={({pressed}) => pressed && { transform: [{ scale: 0.98 }] }}` | kartu |
| `textTransform: 'uppercase'` + `letterSpacing: '0.04em'` | `textTransform: 'uppercase'`, `letterSpacing: fontSize × 0.04` | label kecil |

---

## 2. Color Tokens (terverifikasi 100% dengan `themes/theme/default.js`)

```ts
// src/theme/colors.ts
export const colors = {
  paper: '#ffffff',
  backdrop: '#f1f5f9',            // latar di luar frame (StudentMobileLayout.jsx:22)
  borderSubtle: '#e2e8f0',        // border yang sering dipakai langsung di komponen siswa

  primary:   { light: '#ede7f6', 200: '#b39ddb', main: '#673ab7', dark: '#5e35b1', 800: '#4527a0' },
  secondary: { light: '#ede7f6', 200: '#b39ddb', main: '#673ab7', dark: '#5e35b1', 800: '#4527a0' }, // = primary
  orange:    { light: '#fff3e0', main: '#ff6b35', dark: '#e64a19' },
  success:   { light: '#e8f5e9', 200: '#a5d6a7', main: '#43a047', dark: '#2e7d32' },
  error:     { light: '#ffcdd2', main: '#e53935', dark: '#b71c1c' },
  warning:   { light: '#fff8e1', main: '#ffb300', dark: '#ff8f00' },

  grey: {
    50: '#f8fafc', 100: '#eef2f6', 200: '#e3e8ef', 300: '#cdd5df', 400: '#9aa4b2',
    500: '#697586', 600: '#4b5565', 700: '#364152', 800: '#424242' /* MUI default, lihat catatan */, 900: '#121926',
  },

  block: { lime: '#e9f5e1', lilac: '#ede7f6', cream: '#fdf6ec', mint: '#e0f4f1', pink: '#fce4ec', coral: '#fbe9e7', navy: '#1a1a4e' },

  nav: { active: '#673ab7', inactive: '#94a3b8' },  // StudentBottomNav.jsx:126
} as const;
```

**Catatan**:
- `grey.800` dipakai beberapa komponen web (mis. `DaySelectorPills.jsx:39`, chip filter aktif materi `materials/index.jsx:526`) tetapi **tidak** didefinisikan di `default.js`/`palette.jsx:49-58` → MUI mengisi dari palet grey bawaan MUI, yaitu **`#424242`**. Tambahkan `grey[800] = '#424242'` di token mobile untuk paritas.
- Warna "status" yang ditulis langsung (hard-coded) di komponen siswa dan **harus** dipakai apa adanya:

| Pemakaian | Nilai | Sumber |
| :--- | :--- | :--- |
| Pill "● Sedang Berlangsung" (teks) | `#c2410c` | `ClassScheduleCard.jsx`, `ClassDetailModal.jsx:113` |
| Pill "✓ Selesai KBM" (teks) | `#15803d` | `ClassDetailModal.jsx:128` |
| Submitted (tugas) | latar `#f3e8ff`, teks `#7c3aed` | `AssignmentCard.jsx:43-44, 215-216` |
| Ujian "Menunggu Koreksi Guru" / "Sedang Berjalan" | latar `#fff8e1`, teks `#b78103` | `ExamCard.jsx:101-131` |
| Ujian "Selesai" / "Mendatang" | latar `#e3f2fd`, teks `#1565c0` | `ExamCard.jsx:112-160` |
| Tombol "Lanjutkan Ujian" | `#f57c00` (pressed `#e65100`) | `ExamCard.jsx:134-135` |
| Timer ≤ 5 menit | teks `#e65100`, latar `#fff3e0`, border `#ffe0b2` | `StudentExamRunnerView.jsx:757-770` |
| Timer ≤ 1 menit | teks `#d32f2f`, latar `#ffebee`, border `#ffcdd2` | idem |
| Ragu-ragu | latar `#fff3e0`, teks `#e65100`, border `#ffb74d` | `StudentExamRunnerView.jsx:860-862, 1287-1290` |
| Dijawab (palet) | latar `#e8f5e9`, teks `#2e7d32`, border `#a5d6a7` | `StudentExamRunnerView.jsx:1291-1294` |
| Soal aktif (palet) | `primary.main`, border `#512da8` | `StudentExamRunnerView.jsx:1283-1286` |

---

## 3. Typography

### 3.1. Font
- **Poppins saja** (`src/index.jsx:12-18`, `src/config.js:7`). Web memuat weight 300–800.
- Mobile memuat **400, 500, 600, 700** via `@expo-google-fonts/poppins` + `expo-font` (`useFonts`). 300 & 800 tidak dipakai komponen siswa (aturan AGENTS.md: maks 600 untuk judul entitas; 700 hanya untuk sapaan, angka/nilai, dan judul sheet seperti di web).

```ts
// src/theme/typography.ts
export const fontFamily = {
  400: 'Poppins_400Regular',
  500: 'Poppins_500Medium',
  600: 'Poppins_600SemiBold',
  700: 'Poppins_700Bold',
} as const;
export const font = (weight: 400 | 500 | 600 | 700, size: number, lineHeight?: number) => ({
  fontFamily: fontFamily[weight], fontSize: size, ...(lineHeight ? { lineHeight } : null),
});
```

### 3.2. Variant tema web (`themes/typography.jsx`) — referensi dasar

| Variant | Size | Weight | LineHeight |
| :--- | :--- | :--- | :--- |
| h1 | 34 (2.125rem) | 600 | 1.15 |
| h2 | 28 (1.75rem) | 600 | 1.2 |
| h3 | 22 (1.375rem) | 600 | 1.3 |
| h4 | 18 (1.125rem) | 600 | 1.4 |
| h5 | 16 | 500 | 1.45 |
| h6 / subtitle1 / body1 | 14 | 500 / 500 / 400 | 1.5 / 1.45 / 1.45 |
| subtitle2 / caption | 12 | 400 | 1.5 / 1.0 (caption `letterSpacing 0.06em`) |
| body2 | 13 | 400 | 1.5 |
| overline | 11 | 500 | 1.3, uppercase, `0.1em` |

### 3.3. Skala yang benar-benar dipakai layar siswa (override `sx` di komponen)

Komponen siswa hampir selalu menimpa ukuran variant. **Ikuti tabel ini**, bukan tabel §3.2:

| Peran | Size (px) | Weight | Warna | Sumber |
| :--- | :--- | :--- | :--- | :--- |
| Sapaan Beranda | 21.6 (1.35rem) | 700 | `grey.900` | `dashboard/index.jsx:176` |
| Judul halaman (Jadwal/Tugas/Nilai) | 16.8 (1.05rem) | 600 | `grey.900` | `classes/index.jsx:119`, `assignments/index.jsx:207` |
| Judul sheet detail | 20 (1.25rem) | 700 | `grey.900` | `ClassDetailModal.jsx:166-170` |
| Judul hero KBM | 19.2 (1.2rem) | 700 | putih | `dashboard/index.jsx:235` |
| Judul seksi | 14.7 (0.92rem) | 600 | `grey.900` | `dashboard/index.jsx:330` |
| Judul kartu tugas | 14.7 (0.92rem) | 600 | `grey.900` | `AssignmentCard.jsx:131-132` |
| Body / deskripsi | 13–13.4 (0.82–0.84rem) | 400–500 | `grey.600` | `dashboard/index.jsx:179, 438` |
| Meta / caption | 11.5–12 (0.72–0.75rem) | 400–500 | `grey.500` | `AssignmentCard.jsx:102-104` |
| Label tab bawah | 10.9 (0.68rem) | 500 / 600 aktif | `grey.600` / `primary.main` | `StudentBottomNav.jsx:152-154` |
| Chip kecil | 10.6–11 (0.66–0.68rem) | 500–700 | kontekstual | `AssignmentCard.jsx:200`, `ClassDetailModal.jsx:115` |

- Gunakan `allowFontScaling` default (aksesibilitas) tetapi set `maxFontSizeMultiplier={1.3}` pada label kecil/chip agar layout tidak pecah.

---

## 4. Radius, Spacing, Shadow

### 4.1. Radius
| Elemen | Radius | Sumber |
| :--- | :--- | :--- |
| Bottom sheet (atas) | 24 | `ClassDetailModal.jsx:58` |
| Sheet palet soal | 20 | `StudentExamRunnerView.jsx:1229` |
| Hero KBM, empty state Jadwal | 20 | `dashboard/index.jsx:196`, `classes/index.jsx:218` |
| Kartu standar (tugas, dll.) | 16 | `AssignmentCard.jsx:56` |
| Pil hari | 16 | `DaySelectorPills.jsx:34` |
| Kartu aksi sheet / kartu guru | 14 | `ClassDetailModal.jsx:253, 299` |
| Input pencarian | 14 | `assignments/index.jsx:265` |
| Kotak info / ikon leading | 12 | `ClassDetailModal.jsx:197, 222`, `AssignmentCard.jsx:82` |
| Tombol, chip filter, segmented tab | 10 | `classes/index.jsx:132`, `materials/index.jsx:484` |
| Chip status | 5–8 | `AssignmentCard.jsx:204`, `ClassDetailModal.jsx:117` |
| Default tema | 12 | `config.js:8` |
| Avatar, dot | 9999 | |

### 4.2. Spacing layar
- Padding konten: 16 (`xs: 2`), jarak antar seksi Beranda: 20 (`spacing={2.5}`) (`StudentMobileLayout.jsx:51`, `dashboard/index.jsx:167`).
- Header: horizontal 18, vertikal 12 (`StudentMobileHeader.jsx:52-53`).

### 4.3. Shadow presets

```ts
// src/theme/shadows.ts
import { Platform } from 'react-native';
const s = (color: string, y: number, blur: number, opacity: number, elevation: number) =>
  Platform.select({
    ios: { shadowColor: color, shadowOffset: { width: 0, height: y }, shadowOpacity: opacity, shadowRadius: blur / 2 },
    android: { elevation },
  });

export const shadows = {
  card:       s('#000000', 1, 4, 0.02, 1),        // AssignmentCard.jsx:64
  cardUrgent: s('#ff6b35', 2, 10, 0.06, 2),       // AssignmentCard.jsx:63
  hero:       s('#673ab7', 8, 24, 0.22, 6),       // dashboard/index.jsx:199
  avatar:     s('#673ab7', 2, 8, 0.25, 2),        // StudentMobileHeader.jsx:82
  pillActive: s('#673ab7', 4, 12, 0.28, 4),       // DaySelectorPills.jsx:42
  sheet:      s('#000000', -8, 32, 0.18, 12),     // ClassDetailModal.jsx:63
  tabBar:     s('#000000', -2, 14, 0.03, 4),      // StudentBottomNav.jsx:85
};
```
> CSS `blur` ≈ 2 × iOS `shadowRadius`; nilai di atas adalah pendekatan visual, validasi di perangkat.

---

## 5. Komponen Dasar (dibangun sekali, dipakai semua layar)

| Komponen | Spesifikasi ringkas |
| :--- | :--- |
| `ScreenContainer` | `SafeAreaView` (edges top), latar `paper`, padding 16, `RefreshControl` (tint `primary.main`) |
| `AppHeader` | §0.2 `modules-spec.md` |
| `TabBar` | custom `tabBar` untuk Expo Router `Tabs` — §0.3 `modules-spec.md` |
| `Card` | `Pressable`, radius 16, border 1 `grey.200`, `shadows.card`, pressed scale 0.99 |
| `Chip` | tinggi 20–30, radius 5–10, font 10.6–12; varian `soft` (latar light + teks dark) |
| `FilterPills` | `ScrollView horizontal`, gap 8, chip tinggi 30 radius 10; aktif `grey.800`→ putih (materi) atau `primary.main` (mapel) |
| `SearchInput` | radius 14, ikon search `#9e9e9e` 18px, font 13.6 |
| `SegmentedTabs` | wadah `grey.100` radius 12, item radius 10 — §4.4 `modules-spec.md` |
| `EmptyState` | kartu dashed 1.5 `grey.300`, latar `grey.50`, radius 20, ilustrasi + judul 600 + deskripsi `grey.500` |
| `Sheet` | Expo Router `presentation: 'formSheet'`, `sheetCornerRadius: 24`, `sheetGrabberVisible: true` (iOS), detents `[0.6, 0.92]` |
| `Toast` | pesan sukses/error singkat di atas tab bar |
| `PrimaryButton` | tinggi 48, radius 10, `primary.main`, font 600 15; loading `ActivityIndicator` putih |

Ikon: **`@tabler/icons-react-native`** (paket resmi Tabler, peer `react-native-svg`) dengan nama komponen yang sama seperti web (`IconHome`, `IconClipboardList`, …). Pastikan varian `*Filled` yang dipakai bottom tab tersedia di versi yang di-install; jika tidak, gunakan ikon outline dengan warna aktif.

---

## 6. Ilustrasi Mapel (`ui-component/illustrations/SubjectIllustrations.jsx`)

Port SVG ke `react-native-svg` (`Svg`, `Defs`, `LinearGradient`, `Stop`, `Rect`, `Path`, …). Pemilihan **berurutan** (cocok pertama menang) atas `subjectName.toLowerCase()` (`:515-544`):

| # | Kata kunci (`includes`) | Komponen | Gradient (stop 0 → 1) |
| :--- | :--- | :--- | :--- |
| 1 | `ipa`, `sains`, `alam`, `fisika`, `kimia`, `biologi`, `science` | Science | `#0f5132 → #198754` |
| 2 | `matematika`, `math`, `aljabar`, `kalkulus` | Math | `#d05a04 → #e87c1e` |
| 3 | `bahasa`, `indonesia`, `inggris`, `literatur`, `language` | Language | `#1a237e → #3f51b5` |
| 4 | `sejarah`, `history`, `arkaeologi`, `pancasila`, `ppkn` | History | `#4e342e → #7e57c2` |
| 5 | `geografi`, `geography`, `bumi`, `peta` | Geography | `#004d40 → #008080` |
| 6 | `seni`, `budaya`, `art`, `musik`, `gambar` | Art | `#880e4f → #d81b60` |
| 7 | `komputer`, `informatika`, `tech`, `coding`, `programming` | Tech | `#0d1b2a → #1b263b` |
| 8 | `olahraga`, `penjas`, `pjok`, `sports`, `fisik` | Sports | `#b71c1c → #e65100` |
| 9 | `sosial`, `ips`, `sosiologi`, `ekonomi`, `hukum` | **Geography** (web memakai Geography, bukan Social) | `#004d40 → #008080` |
| – | lainnya | General | `#4a148c → #7b1fa2` |

- `SocialIllustration` (`#0d47a1 → #1976d2`) ada di file tetapi **tidak pernah dipilih** — untuk paritas, ikuti web (aturan #9 → Geography).
- Tinggi: 72 di kartu jadwal, 110 di sheet detail, 120 default.
- Ilustrasi metrik (`MetricIllustrations.jsx`: `AttendanceIllustration`, `TaskIllustration`, `BookIllustration`, `GradeIllustration`) dipakai di Menu Cepat & empty state, dengan `color={{ main: '#673ab7', light: '#ede7f6' }}` dan `orangeColor="#ff6b35"`.

---

## 7. Aksesibilitas & Kenyamanan
- Target sentuh minimal 44×44 (pil hari 58 lebar sudah memenuhi; ikon tutup sheet beri `hitSlop`).
- Semua `Pressable` diberi `accessibilityRole` dan `accessibilityLabel` berbahasa Indonesia.
- Kontras: teks `grey.500` di atas putih hanya untuk meta, bukan konten utama.
- Mode gelap: **tidak** didukung web → kunci `userInterfaceStyle: "light"` di `app.json` untuk F1.
