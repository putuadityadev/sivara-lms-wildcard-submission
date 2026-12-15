# SIVARA LMS — Native Features (Student Mobile App)
## Kemampuan Perangkat, Batasan Expo Go, dan Ketergantungan Backend

> Semua fitur di sini berlabel **[NEW]** (tidak ada di web).
> Kolom **Expo Go** mengacu ke dokumentasi Expo per 2026-10-28 (`architecture-and-skills.md` §1.1, §10).

| # | Fitur | Fase | Expo Go | Backend |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Kamera / galeri / dokumen untuk tugas | F1 | ✅ | ada (`POST`/`PATCH /assignment-submissions`) |
| 2 | Scan QR kode sekolah | F1 | ✅ | ada (`GET /school/public`) |
| 3 | Haptic feedback | F1 | ✅ | – |
| 4 | Offline cache + banner + draft ujian | F1 | ✅ | – |
| 5 | Layar tetap menyala saat ujian | F1 | ✅ | – |
| 6 | Unduh & buka PDF / berkas tugas | F1 | ✅ | ada (`/material-details/:id/download`, `/assignment-submissions/:id/download`) |
| 7 | Pemutar YouTube in-app | F1 | ✅ | – |
| 8 | Face ID / sidik jari (masuk cepat) | F2 | ❌ (Face ID) | – (lebih aman setelah BE-09) |
| 9 | Push notification | F3 | ❌ | **BE-08** |

---

## 1. Kamera, Galeri, Dokumen (Pengumpulan Tugas)

**Paket**: `expo-image-picker`, `expo-image-manipulator`, `expo-document-picker`.

### 1.1. Sumber berkas (sheet "Lampirkan Jawaban")
1. **Ambil Foto** — `ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })` setelah `requestCameraPermissionsAsync()`.
2. **Pilih dari Galeri** — `ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, allowsMultipleSelection: false })`.
3. **Pilih Dokumen** — `DocumentPicker.getDocumentAsync({ type: [...MIME_WHITELIST], copyToCacheDirectory: true, multiple: false })`.

### 1.2. Aturan dari backend (`api-contracts.md` §6.3)
- **Satu berkas** per pengumpulan (`FileInterceptor('file')`). Jangan menawarkan multi-file.
- Maks **25 MB**. Ekstensi/MIME: pdf, doc(x), xls(x), ppt(x), txt, jpg/jpeg, png, webp, zip.
- **HEIC/HEIF tidak diterima** → semua foto **selalu** dikonversi ke JPEG.

### 1.3. Kompresi foto (hemat kuota)
Gunakan API kontekstual (pengganti `manipulateAsync` yang deprecated):
```ts
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
const ctx = ImageManipulator.manipulate(uri);
if (Math.max(width, height) > 1920) ctx.resize(width >= height ? { width: 1920, height: null } : { width: null, height: 1920 });
const img = await ctx.renderAsync();
const out = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });   // out.uri
```
- Nama berkas: `tugas-<assignmentId 8 char>-<yyyyMMdd-HHmm>.jpg`.
- Tampilkan pratinjau + ukuran sebelum kirim; tombol "Ganti".

### 1.4. Beberapa halaman foto (opsional F1+)
Backend hanya menerima satu berkas. Bila ingin "scan beberapa halaman", gabungkan di client menjadi **satu PDF** (mis. dengan `expo-print` `printToFileAsync` dari HTML berisi gambar ter-kompres) lalu kirim sebagai `application/pdf`. Validasi ukuran ≤ 25 MB. Jangan dibangun sebelum alur satu berkas stabil.

---

## 2. Scan QR Kode Sekolah

**Paket**: `expo-camera` (`CameraView`, `useCameraPermissions`).
```tsx
<CameraView
  style={StyleSheet.absoluteFill}
  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
  onBarcodeScanned={scanned ? undefined : ({ data }) => handle(data)}
/>
```
- Parser menerima `sivara://school?tenant=<slug>`, `https://<slug>.sivara.id/...`, atau slug polos (`modules-spec.md` §1.3).
- Viewfinder 240×240, sudut 4px `#673ab7` radius 16, masker `rgba(0,0,0,0.6)`.
- Setelah sukses: haptic `Success` → validasi `GET /school/public`.
- Membuka app dari QR lewat kamera sistem (deep link `sivara://`) **tidak** berfungsi di Expo Go — butuh development build.

---

## 3. Haptics (`expo-haptics`)

| Aksi | API |
| :--- | :--- |
| Ganti tab, pilih pil hari, pilih opsi PG, toggle ragu-ragu | `impactAsync(ImpactFeedbackStyle.Light)` |
| Tekan "Kumpulkan Tugas Sekarang" / "Ya, Kumpulkan" | `impactAsync(ImpactFeedbackStyle.Medium)` |
| Upload tugas sukses, ujian terkirim, QR terdeteksi | `notificationAsync(NotificationFeedbackType.Success)` |
| Token ujian salah, upload gagal | `notificationAsync(NotificationFeedbackType.Error)` |
| Timer ujian menyentuh 5 menit & 1 menit | `notificationAsync(NotificationFeedbackType.Warning)` (sekali per ambang) |

Bungkus dalam `lib/haptics.ts` agar bisa dimatikan dari Profil.

---

## 4. Offline & Jaringan Lemah

**Paket**: `@react-native-community/netinfo`, `@tanstack/query-async-storage-persister`.

1. **Cache baca**: data GET dipersist (kecuali soal ujian). Saat offline, layar menampilkan data terakhir.
2. **Banner offline** tipis di bawah header: "Mode Offline — menampilkan data tersimpan".
3. **Mutasi saat offline**:
   - Progres materi: optimistic + retry saat online.
   - Kumpul tugas: **tidak** diantrekan di F1 — tampilkan "Tidak ada koneksi. Coba lagi saat online." (berkas besar & batas waktu harus jelas bagi siswa).
4. **Ujian**: draft per soal disimpan lokal setiap perubahan; flusher mengirim ulang saat online (aturan `modules-spec.md` §6.4). Submit gagal karena jaringan → retry dengan backoff, tombol tetap tersedia, draft tidak dihapus sampai server mengonfirmasi.
5. Timer ujian tetap berjalan dari `started_at` walau offline; server memberi toleransi 3 menit saat submit (`exam/exam-execution.service.ts:683-690`).

---

## 5. Layar Tetap Menyala Saat Ujian
`expo-keep-awake`: `useKeepAwake()` di layar runner saja.

---

## 6. Unduh & Buka Berkas

**Paket**: `expo-file-system`, `expo-sharing`, `react-native-webview`.

```ts
import { Directory, File, Paths } from 'expo-file-system';
const dir = new Directory(Paths.cache, 'downloads'); dir.create({ idempotent: true, intermediates: true });
const target = new File(dir, safeFileName);
const task = File.createDownloadTask(absoluteUrl, target, {
  headers: { Authorization: `Bearer ${token}`, 'X-Tenant-Context': slug },
});
const file = await task.downloadAsync();          // null jika dijeda
```
- URL: `material.file_url` (resolve ke origin) atau `/material-details/{detailId}/download`; berkas tugas: `/assignment-submissions/{id}/download`.
- Membuka: iOS → tampilkan PDF di layar viewer (`WebView` dengan `source={{ uri: file.uri }}`) atau `Sharing.shareAsync(file.uri)`; Android → `Sharing.shareAsync(file.uri, { mimeType })` agar dibuka aplikasi PDF.
- Simpan di `Paths.cache` (boleh dibersihkan sistem); tombol "Hapus Cache Data" di Profil ikut membersihkan folder ini.
- Catatan SDK 58: `File.write()` menjadi async — tidak dipakai di sini, tetapi perhatikan saat upgrade.

---

## 7. Pemutar YouTube In-App
- `react-native-webview` dengan `https://www.youtube-nocookie.com/embed/{videoId}?rel=0&modestbranding=1&playsinline=1` (sama dengan iframe web, `MaterialDetailModal.jsx:302-303`) + `allowsInlineMediaPlayback`, `mediaPlaybackRequiresUserAction={false}`.
- Sediakan tombol **"Buka di YouTube"** (`Linking.openURL`) sebagai cadangan bila embed ditolak pemilik video atau gagal dimuat.
- Saat mulai diputar → `POST /materials/:id/progress { status: 'IN_PROGRESS' }` (jika belum COMPLETED).

---

## 8. Face ID / Sidik Jari — F2 (Development Build)

**Paket**: `expo-local-authentication` (+ config plugin `faceIDPermission`).
- **Tidak bisa diuji di Expo Go untuk Face ID** — wajib development build (EAS).
- Model: biometrik adalah **gerbang lokal** untuk membuka refresh token yang sudah tersimpan, bukan login server.
  1. Setelah login sukses pertama, tawarkan "Aktifkan Masuk Cepat dengan Face ID / Sidik Jari?" hanya jika `hasHardwareAsync()` && `isEnrolledAsync()`.
  2. Saat membuka app: `authenticateAsync({ promptMessage: 'Masuk ke Sivara', cancelLabel: 'Batal' })` → sukses → lanjut sesi (refresh jika perlu).
  3. Gagal/dibatalkan → layar login biasa (sistem otomatis fallback ke passcode perangkat kecuali `disableDeviceFallback`).
- Refresh token saat ini berumur **7 hari tanpa rotasi** (`auth/auth.service.ts:109-111`) → setelah 7 hari siswa tetap harus login ulang. Rekomendasi: kerjakan BE-09 sebelum mengaktifkan fitur ini di produksi.
- Alternatif lebih kuat: `SecureStore.setItemAsync(key, value, { requireAuthentication: true })` — juga butuh development build (tidak didukung Expo Go).

---

## 9. Push Notification — F3 (Development Build + BE-08)

**Paket**: `expo-notifications`, `expo-device`, `expo-constants`.
- Remote push **tidak** tersedia di Expo Go Android sejak SDK 53; dokumentasi: development build diperlukan untuk push.
- Alur klien: minta izin → `getExpoPushTokenAsync({ projectId })` (projectId EAS) → `POST /users/me/push-tokens` (**BE-08**, belum ada) → hapus di logout.
- SDK 58: notifikasi foreground ditampilkan secara default kecuali `setNotificationHandler` mengatur lain.
- Skenario yang datanya sudah ada di backend (pengirim perlu dibuat di BE-08):

| Event | Pemicu backend | Isi |
| :--- | :--- | :--- |
| Tugas baru | guru membuat assignment | "Tugas baru: {judul} ({mapel})" |
| Nilai tugas masuk | `PATCH /assignment-submissions/:id/grade` | "Tugas {judul} sudah dinilai" |
| Ujian dipublikasikan | exam → `PUBLISHED` | "Ujian {judul} dijadwalkan {tanggal} {jam} WITA" |
| Pengingat deadline H-1 | scheduler (baru) | "Tugas {judul} berakhir besok" |

- **Jangan** mengirim token ujian via push (rahasia pengawas).
- Deep link dari notifikasi → `sivara://assignment/{id}` dsb. (butuh development build).

---

## 10. Penyimpanan Aman
- `expo-secure-store` (iOS Keychain / Android Keystore) untuk slug & token (`modules-spec.md` §1.5).
- Key: hanya `[A-Za-z0-9._-]`. Expo tidak memberi batas ukuran baku; JWT Sivara kecil, aman.
- iOS: item Keychain dapat **bertahan setelah uninstall** → bersihkan pada first launch.
- Android: data hilang saat uninstall.
