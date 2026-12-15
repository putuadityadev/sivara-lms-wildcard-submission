# Preview Fitur Native — Sivara Siswa (Mobile)

> Status per **17 Nov 2026**, diverifikasi dari kode `sivara-student-mobile` (Expo SDK 58, React Native 0.88).
> Dokumen ini merangkum fitur yang memakai kemampuan perangkat (kamera, berkas, notifikasi, dll.), cara mencobanya, dan batasannya.

## Ringkasan

| # | Fitur | Status | Expo Go | APK build | File utama |
|---|---|---|---|---|---|
| 1 | Push notification (FCM) | ✅ Tersedia | ❌ (Android, sejak SDK 53) | ✅ | `src/lib/notifications.ts`, `src/app/_layout.tsx` |
| 2 | Kumpul tugas dengan foto / galeri / dokumen | ✅ Tersedia | ✅ | ⏳ perlu build ulang | `src/app/(app)/assignment/[id].tsx`, `src/lib/attachments.ts` |
| 3 | Pindai QR sekolah | ✅ Tersedia | ✅ | ⏳ perlu build ulang | `src/app/(auth)/scan.tsx`, `src/lib/schoolQr.ts` |
| 4 | Unduh & buka berkas (PDF materi, berkas tugas) | ✅ Tersedia | ✅ | ⏳ perlu build ulang | `src/lib/fileDownload.ts`, `src/app/(app)/material/[id].tsx` |
| 5 | Pemutar YouTube di dalam aplikasi | ✅ Tersedia | ✅ | ⏳ perlu build ulang | `src/components/YoutubePlayer.tsx` |
| 6 | Notifikasi lokal & channel Android | ✅ Tersedia | ✅ | ✅ | `src/lib/notifications.ts` |
| 7 | Layar tetap menyala saat ujian | 🔲 Belum | ✅ | ✅ | paket `expo-keep-awake` terpasang |
| 8 | Haptic feedback | 🔲 Belum | ✅ | ✅ | paket `expo-haptics` terpasang |
| 9 | Penyimpanan sesi aman (Keychain/Keystore) | 🔲 Belum | ✅ | ✅ | paket `expo-secure-store` terpasang (sesi masih di AsyncStorage) |
| 10 | Banner offline | 🔲 Belum | ✅ | ✅ | butuh `@react-native-community/netinfo` |
| 11 | Masuk cepat Face ID / sidik jari | 🔲 Belum | ❌ | ✅ | butuh `expo-local-authentication` |
| 12 | Deep link `sivara://` dari luar aplikasi | 🔲 Belum diuji | ❌ | ✅ | `scheme: "sivara"` di `app.json` |

> ⏳ **APK EAS terakhir** (build `77f59667`, 17 Nov 2026) dibuat **sebelum** fitur 2–5 ditambahkan. APK itu hanya berisi push notification. Fitur 2–5 bisa dicoba sekarang di **Expo Go**, atau lewat build EAS baru.

---

## 1. Push Notification (FCM)

**Yang terjadi:** setelah login, aplikasi meminta izin notifikasi, mengambil token FCM perangkat, lalu mendaftarkannya ke backend (`POST /notifications/device-token`). Token dilepas saat logout.

| Notifikasi | Pemicu (dari guru / sistem) | Channel Android | Tap membuka |
|---|---|---|---|
| Tugas Baru | Guru membuat tugas di course | `sivara_assignments` | `/assignments` |
| Tugas Dinilai | Guru menilai kiriman siswa | `sivara_assignments` | `/assignments` |
| Tenggat Dekat | Cron tiap jam, tenggat < 24 jam | `sivara_assignments` | `/assignments` |
| Materi Baru | Guru menambah materi ke course | `sivara_materials` | `/materials` |
| Jadwal Ujian | Guru mem-publish ujian dengan course | `sivara_exams` | `/exams` |
| Jadwal Hari Ini | Cron 06:00 Senin–Sabtu | `sivara_schedules` | — |

- Hanya **siswa** yang menerima push (dikirim ke siswa aktif di kelas course tersebut).
- Foreground: tampil sebagai banner + inbox ter-refresh. Background/tertutup: muncul di system tray.
- Emulator Android harus memakai image **Google Play / Google APIs**.

**Batasan:** tidak jalan di Expo Go Android. Tap notifikasi saat aplikasi benar-benar tertutup (cold start) belum diverifikasi.

---

## 2. Kumpul Tugas dengan Berkas

**Alur siswa:** buka tugas → tab **Pengumpulan** → pilih **Kamera**, **Galeri**, atau **Dokumen** → pratinjau (thumbnail/nama + ukuran) → **Kumpulkan Tugas Sekarang** (progres "Mengunggah… 45%").

- **Foto** (kamera/galeri) otomatis diperkecil ke sisi terpanjang 1920 px dan disimpan sebagai **JPEG** — sekaligus mengatasi HEIC dari iPhone yang ditolak backend.
- **Dokumen**: PDF, Word, Excel, PowerPoint, TXT, JPG/PNG/WEBP, ZIP.
- Aturan backend: **1 berkas**, maks. **25 MB**. Teks jawaban dan tautan tetap bisa diisi bersamaan.
- Setelah terkirim: tombol **Lihat Berkas Terkirim** mengunduh dan membuka berkas yang sudah dikumpulkan.
- Guru melihat foto/PDF langsung di modal penilaian web (`SubmissionPreviewModal.jsx`).

**Batasan:** belum ada kirim ulang untuk tugas berstatus *dikembalikan* (backend sudah mendukung lewat `PATCH`).

---

## 3. Pindai QR Sekolah

**Alur:** layar "Temukan Sekolah Kamu" → **Pindai QR Code Sekolah** → arahkan kamera → sekolah divalidasi ke `GET /school/public` → lanjut ke login.

Format QR yang diterima:

| Isi QR | Kegunaan |
|---|---|
| `https://spensixkita.sivara.id` | Disarankan untuk dicetak (kamera HP biasa tetap membuka web sekolah) |
| `sivara://school?tenant=spensixkita` | Khusus aplikasi |
| `spensixkita` | Paling sederhana, untuk tes |

- Izin kamera ditolak → penjelasan + tombol **Izinkan Kamera** / **Buka Pengaturan**, dan opsi **Masukkan Kode Manual**.
- Mode dev menampilkan tombol **[DEV] Simulasikan QR spensixkita**.

**Batasan:** belum ada generator QR di web admin — QR dibuat manual dengan generator QR mana saja.

---

## 4. Unduh & Buka Berkas

- Kartu **PDF/berkas** di detail materi → diunduh lewat `/material-details/:id/download` (dengan token login) → dibuka dengan viewer bawaan perangkat (`File.preview`), atau share sheet bila tidak ada viewer.
- Berkas disimpan di cache aplikasi (`cache/downloads`).
- Token kedaluwarsa → aplikasi me-refresh token lalu mencoba sekali lagi.

**Batasan:** emulator Android biasanya tidak punya aplikasi PDF, jadi yang muncul share sheet.

---

## 5. Pemutar YouTube

- Ketuk kartu video di detail materi → video diputar **di dalam layar materi** (16:9, bisa layar penuh). Ketuk lagi untuk menutup.
- Tombol **Buka di YouTube** selalu tersedia sebagai cadangan.
- Membuka video/berkas/tautan pertama kali menandai materi **Sedang Dipelajari**.

**Batasan:** belum diuji di perangkat; bila YouTube menolak embed ("Error 153"), gunakan tombol **Buka di YouTube**.

---

## 6. Notifikasi Lokal & Channel Android

Lima channel dibuat saat aplikasi dibuka, sehingga siswa bisa mengatur prioritas per jenis di Pengaturan Android:
**Jadwal & Pengingat Ujian** (MAX), **Tugas & Nilai Siswa** (HIGH), **Materi & Modul Belajar**, **Jadwal KBM Hari Ini**, **Pemberitahuan Umum** (DEFAULT).

---

## Cara Mencoba

### Akun lokal (tenant `spensixkita`, password `Password123!`)

| Peran | Email |
|---|---|
| Siswa (9A) | `aditya.pratama@spensixkita.sch.id` |
| Siswa (8A) | `rizky.ramadhan@spensixkita.sch.id` |
| Guru (Matematika 9A, B. Inggris 8A) | `budi.santoso@spensixkita.sch.id` |

### Skenario uji singkat

| Fitur | Langkah | Hasil yang diharapkan |
|---|---|---|
| Push | Login siswa 9A di APK → di web, Budi membuat tugas di **Matematika 9A** | Notifikasi "Tugas Baru" muncul; tap membuka daftar tugas |
| Kumpul tugas | Buka tugas → Pengumpulan → Kamera → Kumpulkan | Progres unggah, status terkirim; guru melihat foto di web |
| QR | Keluar → Temukan Sekolah → Pindai QR berisi `spensixkita` | Nama sekolah tervalidasi, masuk ke layar login |
| PDF | Buka materi berisi PDF → ketuk kartu PDF | Berkas terunduh dan terbuka di viewer |
| YouTube | Buka materi berisi video → ketuk kartu video | Video diputar di dalam aplikasi |

### Prasyarat
- Backend jalan (`npm run start:dev`), Redis di `localhost:6379`, Postgres di `localhost:5434`.
- Ponsel/emulator bisa menjangkau `EXPO_PUBLIC_API_URL` (`http://192.168.1.2:3001/api`).
- Untuk push: APK/development build, bukan Expo Go.

---

## Rekomendasi Berikutnya

1. **Build EAS baru** agar fitur 2–5 ada di APK.
2. **Layar tetap menyala saat ujian** (`useKeepAwake`) — kecil, berdampak langsung.
3. **Haptic** pada kirim tugas, QR terdeteksi, dan ambang timer ujian.
4. **Pindahkan token sesi ke SecureStore**.
5. **Generator QR Sekolah** di halaman pengaturan admin web.
6. **Kirim ulang tugas** berstatus dikembalikan.
