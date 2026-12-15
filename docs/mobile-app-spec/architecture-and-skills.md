# SIVARA LMS — Mobile Architecture & Developer SOP
## React Native + Expo (Student App) — Siap Dikembangkan dari Windows + iPhone (Expo Go)

> **Diverifikasi terhadap dokumentasi resmi Expo per 2026-10-28** (lihat §9 Referensi).
> **Target dev**: Windows PC + iPhone fisik via **Expo Go** (App Store).

---

## 1. Keputusan Versi

| Item | Keputusan | Alasan (terverifikasi) |
| :--- | :--- | :--- |
| **Expo SDK** | **57** (React Native 0.86, React 19.2) | SDK 58 rilis 15 Okt 2026, tetapi **Expo Go untuk SDK 58 belum tersedia** di App Store/Play Store ("within a few weeks"); `create-expo-app` masih membuat proyek SDK 57. Expo Go iOS sudah mendukung SDK 57. |
| Upgrade ke SDK 58 | Setelah Expo Go SDK 58 rilis, jalankan `npx expo install expo@^58.0.0 --fix` | Changelog SDK 58. Perhatikan breaking change `expo-file-system` (`File.write()` menjadi async) dan `expo-router` (navigasi di-rework). |
| Node.js | **22 LTS ≥ 22.13** (hindari versi ganjil) | Syarat SDK 58 (aman juga untuk 57). |
| Bahasa | TypeScript strict | |
| Routing | **Expo Router** (bawaan template) | file-based, `Stack.Protected` untuk auth, `presentation: 'formSheet'` untuk bottom sheet native. |
| Styling | **`StyleSheet` + token** (`design.md`) | Paritas angka 1:1 dengan `sx` MUI; tanpa dependensi tambahan. NativeWind/Uniwind **tidak** dipakai di F1. |
| Server state | **TanStack Query v5** + persister AsyncStorage | cache, retry, offline. |
| Client state | **Zustand** (sesi & tenant) | ringan. |
| HTTP | **Axios** | interceptor setara `sivara-frontend/src/api/httpClient.js`. |
| Validasi respons | **Zod** | menegakkan kontrak `api-contracts.md` saat runtime (dev) & test. |
| Bottom sheet | **Expo Router `formSheet`** (native) | menggantikan `@gorhom/bottom-sheet` — satu dependensi lebih sedikit, didukung resmi. |
| Ikon | `@tabler/icons-react-native` + `react-native-svg` | nama ikon sama dengan web. |

> **Aturan instalasi**: semua paket native/Expo dipasang dengan `npx expo install <pkg>` agar versinya cocok dengan SDK. **Jangan** pin versi manual di dokumen ini.

### 1.1. Kompatibilitas Expo Go (penting untuk alur Windows + iPhone)

| Kemampuan | Expo Go | Catatan |
| :--- | :--- | :--- |
| Router, SecureStore (tanpa `requireAuthentication`), Camera + QR, Image Picker, Image Manipulator, Document Picker, File System, Sharing, Haptics, NetInfo, WebView, Web Browser, Keep Awake, Fonts, SVG, Blur | ✅ | Cukup untuk seluruh **F1** |
| Local notifications | ✅ | |
| **Push notifications (remote)** | ❌ Android (sejak SDK 53); dokumentasi: "A development build is required to use push notifications." | **F3**, development build |
| **Face ID** (`expo-local-authentication`) | ❌ "FaceID authentication for iOS is not supported in Expo Go." | **F2**, development build |
| Custom URL scheme `sivara://` membuka app | ❌ (Expo Go memakai skema `exp://`) | QR tetap bisa diparse di dalam app; deep link sistem → development build |

**Development build dari Windows**: gunakan **EAS Build** (cloud). Instal ke iPhone butuh **Apple Developer Program** dan pendaftaran device. Ini hanya diperlukan untuk F2/F3.

---

## 2. Inisialisasi Proyek

```powershell
# Windows PowerShell — di luar folder sivara-lms-v2 atau sebagai folder baru di root repo
npx create-expo-app@latest sivara-student-mobile
cd sivara-student-mobile

# Paket inti (versi dipilih otomatis sesuai SDK)
npx expo install expo-secure-store @react-native-async-storage/async-storage `
  expo-font @expo-google-fonts/poppins react-native-svg expo-blur `
  expo-camera expo-image-picker expo-image-manipulator expo-document-picker `
  expo-file-system expo-sharing expo-web-browser expo-haptics expo-keep-awake `
  @react-native-community/netinfo react-native-webview expo-constants

# Paket JS murni
npm install axios @tanstack/react-query @tanstack/react-query-persist-client `
  @tanstack/query-async-storage-persister zustand zod @tabler/icons-react-native

# Dev & test
npm install -D jest-expo jest @testing-library/react-native @types/jest
```

`app.json` (bagian penting):
```jsonc
{
  "expo": {
    "name": "Sivara Siswa",
    "slug": "sivara-student-mobile",
    "scheme": "sivara",
    "userInterfaceStyle": "light",
    "ios": { "supportsTablet": false, "bundleIdentifier": "id.sivara.student" },
    "android": { "package": "id.sivara.student" },
    "plugins": [
      "expo-router",
      "expo-font",
      "expo-secure-store",
      ["expo-camera", { "cameraPermission": "Sivara memerlukan kamera untuk memindai QR sekolah dan memotret tugas." }],
      ["expo-image-picker", { "photosPermission": "Sivara memerlukan akses foto untuk melampirkan jawaban tugas.", "cameraPermission": "Sivara memerlukan kamera untuk memotret tugas." }]
    ]
  }
}
```
> `bundleIdentifier`/`package` di atas usulan — tetapkan sebelum build pertama (tidak bisa diubah setelah rilis store).

### 2.1. Environment Variables
Expo meng-inline variabel berprefiks `EXPO_PUBLIC_` saat bundling. **Jangan** menaruh rahasia di sini.

```dotenv
# .env.development
EXPO_PUBLIC_API_URL=http://192.168.1.15:3001/api   # IPv4 LAN PC Windows, BUKAN localhost
EXPO_PUBLIC_DEFAULT_TENANT_SLUG=                   # isi untuk build satu sekolah (melewati layar pilih sekolah)
EXPO_PUBLIC_USE_MOCKS=false
```
Produksi (infrastruktur sekarang): base URL dibentuk per slug → `https://${slug}.sivara.id/api` (lihat `api-contracts.md` §1.1, BE-01).

---

## 3. Struktur Folder

```
sivara-student-mobile/
├── src/
│   ├── app/                                  # Expo Router
│   │   ├── _layout.tsx                       # Providers + fonts + Stack.Protected
│   │   ├── (auth)/
│   │   │   ├── school.tsx                    # kode sekolah
│   │   │   ├── scan.tsx                      # QR
│   │   │   └── login.tsx
│   │   └── (app)/
│   │       ├── _layout.tsx                   # Stack: tabs + layar detail + sheet
│   │       ├── (tabs)/
│   │       │   ├── _layout.tsx               # Tabs + custom tabBar + AppHeader
│   │       │   ├── index.tsx                 # Beranda
│   │       │   ├── classes.tsx               # Jadwal
│   │       │   ├── assignments.tsx           # Tugas
│   │       │   ├── materials.tsx             # Materi
│   │       │   └── exams.tsx                 # Ujian
│   │       ├── class/[id].tsx                # sheet detail kelas
│   │       ├── weekly-schedule.tsx           # sheet jadwal mingguan
│   │       ├── assignment/[id].tsx           # sheet detail tugas
│   │       ├── material/[id].tsx             # sheet detail materi
│   │       ├── exam/[examId].tsx             # runner full screen
│   │       ├── grades.tsx
│   │       └── profile.tsx
│   ├── api/
│   │   ├── client.ts                         # axios + interceptor (§5)
│   │   ├── endpoints/                        # 1 file per modul, fungsi bertipe
│   │   │   ├── school.ts  auth.ts  dashboard.ts  courses.ts
│   │   │   ├── assignments.ts  materials.ts  exams.ts
│   │   ├── schemas/                          # zod schema = api-contracts.md
│   │   └── mock/                             # adapter mock (EXPO_PUBLIC_USE_MOCKS)
│   ├── features/                             # mapper & hook per modul (logika dari modules-spec.md)
│   │   ├── schedule/ (mapCoursesToSchedulesByDay, getWeeklyDays)
│   │   ├── assignments/ (mergeAssignments)
│   │   ├── materials/ (scopeMaterials, mapMaterial)
│   │   ├── exams/ (getStudentExamState, useExamRunner, useDraftSync)
│   │   └── grades/ (buildGradeItems, getGradePredicate)
│   ├── components/  (ui/, cards/, sheets/, illustrations/, navigation/)
│   ├── theme/       (colors.ts, typography.ts, shadows.ts, spacing.ts)
│   ├── stores/      (session.ts)
│   ├── lib/         (time.ts — WITA helpers, storage.ts, url.ts, haptics.ts)
│   └── mocks/       (*.json dari mock-data.md)
├── app.json
└── .env.development
```
**Aturan**: layar (`src/app/**`) tidak boleh memanggil Axios langsung — selalu lewat hook di `features/*` yang memakai `api/endpoints/*`. Mapper harus fungsi murni yang bisa di-unit-test.

---

## 4. Navigasi & Guard

```tsx
// src/app/_layout.tsx (inti)
<Stack screenOptions={{ headerShown: false }}>
  <Stack.Protected guard={!session.hasTenant || !session.isAuthenticated}>
    <Stack.Screen name="(auth)" />
  </Stack.Protected>
  <Stack.Protected guard={session.hasTenant && session.isAuthenticated}>
    <Stack.Screen name="(app)" />
  </Stack.Protected>
</Stack>
```
```tsx
// src/app/(app)/_layout.tsx — sheet native
const sheet = { presentation: 'formSheet', sheetGrabberVisible: true, sheetCornerRadius: 24, sheetAllowedDetents: [0.6, 0.92] } as const;
<Stack screenOptions={{ headerShown: false }}>
  <Stack.Screen name="(tabs)" />
  <Stack.Screen name="class/[id]" options={sheet} />
  <Stack.Screen name="weekly-schedule" options={sheet} />
  <Stack.Screen name="assignment/[id]" options={sheet} />
  <Stack.Screen name="material/[id]" options={sheet} />
  <Stack.Screen name="exam/[examId]" options={{ gestureEnabled: false }} />
  <Stack.Screen name="grades" />
  <Stack.Screen name="profile" />
</Stack>
```
- Splash ditahan (`SplashScreen.preventAutoHideAsync`) sampai font termuat **dan** sesi dipulihkan dari SecureStore.
- Android form sheet: header native tidak dirender → judul & tombol tutup ditaruh di konten (sesuai dokumentasi).

---

## 5. HTTP Client (wajib)

```ts
// src/api/client.ts — ringkasan perilaku (implementasi lengkap mengikuti pola httpClient.js web)
const api = axios.create({ timeout: 15000, headers: { Accept: 'application/json' } });

api.interceptors.request.use(async (cfg) => {
  const slug = useSession.getState().slug;
  if (!slug) throw new MissingTenantError();                  // jangan pernah kirim tanpa tenant (fallback spensixkita!)
  cfg.baseURL = resolveBaseUrl(slug);                        // dev: EXPO_PUBLIC_API_URL ; prod: https://<slug>.sivara.id/api
  cfg.headers['X-Tenant-Context'] = slug;
  const token = useSession.getState().accessToken;
  if (token && !cfg.headers.Authorization) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (res) => unwrap(res.data),                                 // 'data' in body ? body.data : body
  async (err) => { /* lihat aturan 401 di bawah */ }
);
```

**Aturan 401** (penting — backend memakai 401 juga untuk error bisnis ujian):
1. Request ke `/auth/login` atau `/auth/refresh` → **jangan** refresh.
2. Request ke `/student-exams/:id/start` atau `/student-exams/:id/questions` yang 401 dengan `message` diawali **`"Token ujian tidak valid"`** atau **`"Sesi ujian belum dimulai"`** (`exam/exam-execution.service.ts:416-418, 497-499`) → kembalikan error bisnis ke UI, **jangan** refresh/logout. 401 lain di endpoint itu (mis. `"Sesi autentikasi tidak valid atau telah berakhir."` hasil humanize JWT, `common/filters/global-exception.filter.ts:54-57`) diperlakukan sebagai 401 JWT biasa.
3. Selain itu: refresh sekali dengan antrean (single-flight). Gagal → hapus sesi, arahkan ke login dengan pesan.
4. Simpan `refresh_token` baru bila respons refresh menyertakannya (siap untuk BE-09).

**Normalisasi error** → `ApiError { status, message, errors?, isNetwork, isTimeout }`. Pesan: pakai `message` backend; network → "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."; timeout → "Koneksi ke server timeout. Coba lagi nanti." (sama dengan web).

**Upload multipart** (React Native):
```ts
const form = new FormData();
form.append('assignmentId', id);
form.append('submissionText', note ?? '');
form.append('file', { uri, name, type } as any);   // RN file part
await api.post('/assignment-submissions', form, { headers: { 'Content-Type': 'multipart/form-data' }, onUploadProgress });
```

**URL relatif dari backend** (`/api/storage/...`, `/api/material-details/.../download`): resolve terhadap **origin** base URL (`new URL(path, origin)`), jangan menggabung string `baseURL + path` (akan menjadi `/api/api/...`).

---

## 6. Data Layer (TanStack Query)

| Query key | Endpoint | `staleTime` |
| :--- | :--- | :--- |
| `['school', slug]` | `GET /school/public` | 24 jam |
| `['me']` | `GET /auth/me` | 10 menit |
| `['dashboard']` | `GET /dashboard/student` | 1 menit |
| `['courses']` | `GET /courses/my-courses` | 10 menit |
| `['assignments']`, `['submissions']` | tugas & submisi | 1 menit |
| `['materials']`, `['materialProgress']` | materi & progres | 5 menit |
| `['exams']` | `GET /student-exams/with-status` | 30 detik (refetch saat fokus) |
| `['examQuestions', examId]` | soal | `0`, **tidak** dipersist |

- Hubungkan `focusManager` ke `AppState` dan `onlineManager` ke NetInfo (pola resmi TanStack untuk React Native).
- Persist cache ke AsyncStorage (`persistQueryClient`), **kecuali** soal ujian & data sensitif.
- Mutasi menginvalidasi: kumpul tugas → `assignments`, `submissions`, `dashboard`; progres materi → `materialProgress`; submit ujian → `exams`, `dashboard`.
- Query key selalu di-scope per `slug` + `userId` (prefix) agar ganti akun/sekolah tidak membocorkan cache.

---

## 7. Zona Waktu
- Semua logika "hari ini / jam sekarang" memakai **`Asia/Makassar`** (zona yang dipakai backend dashboard), bukan zona HP:
```ts
// src/lib/time.ts
export const SCHOOL_TZ = 'Asia/Makassar';
export function nowInSchool() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: SCHOOL_TZ, hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'long' })
    .formatToParts(new Date());
  // → { date: 'YYYY-MM-DD', time: 'HH:MM', weekday: 'Monday' … }
}
```
- Tampilan tanggal: `toLocaleDateString('id-ID', { timeZone: SCHOOL_TZ, … })`.
- Verifikasi di perangkat bahwa Hermes mendukung opsi `timeZone`; jika tidak, gunakan offset tetap +08:00 (WITA tidak memakai DST).

---

## 8. Preview di iPhone dari Windows (Expo Go)

1. **Expo Go** dari App Store. Login akun Expo di Expo Go **dan** di CLI (`npx expo login`) — wajib untuk SDK 57 di perangkat iOS fisik (akun harus sama).
2. PC & iPhone di **Wi-Fi yang sama**. Cek IPv4: `ipconfig` → isi `EXPO_PUBLIC_API_URL`.
3. Backend: `npm run start:dev` di `sivara-backend` (listen `0.0.0.0:3001`). Izinkan port **3001** dan **8081** di Windows Defender Firewall (jaringan Private).
4. Jalankan app: `npx expo start` (LAN). Jika Wi-Fi memakai *client isolation*: `npx expo start --tunnel` — **catatan**: tunnel hanya untuk bundler; API backend tetap harus bisa dijangkau iPhone (gunakan hotspot HP / ngrok untuk backend; CORS backend dev sudah mengizinkan `*.ngrok-free.app`, `main.ts:65`).
5. Scan QR dari terminal dengan kamera iPhone → buka di Expo Go. Izinkan **Local Network** saat diminta.
6. Uji cepat koneksi backend dari iPhone: buka Safari `http://<IP>:3001/api/health`.

Data dev: tenant lokal (mis. `spensixkita`, lihat `sivara-backend/AGENTS.md`) — isi slug di layar Pilih Sekolah atau `EXPO_PUBLIC_DEFAULT_TENANT_SLUG`.

---

## 9. SOP untuk AI Agent / Developer

1. **Zero hallucination**: setiap field/endpoint harus ada di `api-contracts.md`. Butuh sesuatu yang tidak ada → catat di `backend-requirements-mobile.md`, jangan dibuat-buat di client atau mock.
2. **Paritas**: sebelum membuat layar, buka file web yang dirujuk `modules-spec.md`; label teks, urutan, dan aturan status harus sama — kecuali yang ditandai **[FIX]** (§9 `modules-spec.md`).
3. **Zod schema** untuk setiap respons; di dev, kegagalan parse → log keras (bukan crash). Mock wajib lolos schema yang sama.
4. **Mapper murni + unit test** untuk: `getStudentExamState`, `mapCoursesToSchedulesByDay` (termasuk bentrok), `mergeAssignments`, `scopeMaterials`, `buildGradeItems`, perhitungan timer, parser QR, `unwrap`, resolver URL.
5. **Safe area** di semua layar (`react-native-safe-area-context`); tab bar `paddingBottom = max(insets.bottom, 8)`.
6. **Keyboard**: form login/token/catatan/esai memakai `KeyboardAvoidingView` (`behavior="padding"` iOS) atau scroll yang menyesuaikan.
7. **Tanpa secret di bundle**; token hanya di SecureStore; jangan log token.
8. **Aksesibilitas**: label Bahasa Indonesia, target sentuh ≥ 44.
9. **Definition of Done per layar**: paritas visual dicek berdampingan dengan web di lebar 390 px; loading/empty/error state ada; berjalan di Expo Go iPhone dengan backend lokal; unit test mapper hijau.

### Roadmap Sprint (F1)
| Sprint | Isi | Keluaran |
| :--- | :--- | :--- |
| 1 | Init SDK 57, theme tokens, font, ikon, komponen dasar, HTTP client + session + guard, layar Pilih Sekolah/QR/Login | Login end-to-end ke backend lokal |
| 2 | Shell (header, tab bar), Beranda, Jadwal (+ detail & mingguan) | Paritas Beranda & Jadwal |
| 3 | Tugas (list, detail, kamera/galeri/dokumen, kumpul & ubah) | Pengumpulan tugas end-to-end |
| 4 | Materi (scoping, detail, YouTube, PDF), Ujian list + token + runner + autosave | Ujian end-to-end |
| 5 | Nilai, Profil, offline cache + banner, hardening (429, retry), uji paritas | Rilis internal (Expo Go / TestFlight via EAS) |

---

## 10. Referensi Dokumentasi (dicek 2026-10-28)
- Expo SDK reference & tabel versi: https://docs.expo.dev/versions/latest/
- Changelog SDK 58: https://expo.dev/changelog/sdk-58 · SDK 57: https://expo.dev/changelog/sdk-57
- Expo Go SDK 57 di iOS & syarat login: https://dev.to/expo/running-an-expo-sdk-57-app-in-expo-go-you-now-need-to-be-logged-in-on-both-ends-32ef
- Expo Router protected routes: https://docs.expo.dev/router/advanced/protected/ · modals/form sheet: https://docs.expo.dev/router/advanced/modals/
- Notifications (batas Expo Go): https://docs.expo.dev/versions/latest/sdk/notifications/
- Local Authentication (Face ID di Expo Go): https://docs.expo.dev/versions/latest/sdk/local-authentication/
- SecureStore: https://docs.expo.dev/versions/latest/sdk/securestore/
- Camera (QR): https://docs.expo.dev/versions/latest/sdk/camera/
- File System (download dengan header): https://docs.expo.dev/versions/latest/sdk/filesystem/
- Image Manipulator: https://docs.expo.dev/versions/latest/sdk/imagemanipulator/
- WebView: https://docs.expo.dev/versions/latest/sdk/webview/
- Environment variables: https://docs.expo.dev/guides/environment-variables/
- Development builds: https://docs.expo.dev/develop/development-builds/introduction/
