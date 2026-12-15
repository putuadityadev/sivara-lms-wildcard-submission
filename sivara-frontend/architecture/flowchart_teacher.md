// Alur Mengajar Harian (Revised - Intent Based)
title Alur Mengajar Harian
direction right

Alur Mengajar Harian [color: grey] {
  Start [shape: circle]
  Guru Login [color: green]
  Beranda [color: purple]
  Klik Menu Absensi [color: green]
  Pilih Kelas [color: green]
  Ada Jadwal Hari Ini? [shape: diamond]
  Tampilkan Siswa [color: purple]
  State Tidak Ada Jadwal [color: grey]
  Isi atau Edit Absensi [color: green]
  Simpan [color: green]
  Sistem Auto Tandai Sesi Selesai [color: green]
  Selesai [shape: circle]
}

Start > Guru Login
Guru Login > Beranda
Beranda > Klik Menu Absensi
Klik Menu Absensi > Pilih Kelas
Pilih Kelas > Ada Jadwal Hari Ini?
Ada Jadwal Hari Ini? > Tampilkan Siswa: Yes
Ada Jadwal Hari Ini? > State Tidak Ada Jadwal: No
State Tidak Ada Jadwal > Selesai
Tampilkan Siswa > Isi atau Edit Absensi > Simpan
Simpan > Sistem Auto Tandai Sesi Selesai > Selesai



// Alur Persiapan Materi (Revised - Intent Based)
title Alur Persiapan Materi
direction right

Alur Persiapan Materi [color: grey] {
  Start [shape: circle]
  Guru Login [color: green]
  Beranda [color: purple]
  Klik Menu Materi [color: green]
  Pilih Kelas [color: green]
  Tampilkan List Sesi Pertemuan [color: purple]
  Ada Materi Yang Belum Disiapkan? [shape: diamond]
  Tampilkan CTA Setup Materi [color: purple]
  Semua Materi Sudah Terisi [color: grey]
  Pilih Sesi [color: green]
  Isi Materi Pertemuan [color: green]
  Simpan [color: green]
  Selesai [shape: circle]
}

Start > Guru Login
Guru Login > Beranda
Beranda > Klik Menu Materi
Klik Menu Materi > Pilih Kelas
Pilih Kelas > Tampilkan List Sesi Pertemuan
Tampilkan List Sesi Pertemuan > Ada Materi Yang Belum Disiapkan?
Ada Materi Yang Belum Disiapkan? > Tampilkan CTA Setup Materi: Yes
Ada Materi Yang Belum Disiapkan? > Semua Materi Sudah Terisi: No
Semua Materi Sudah Terisi > Selesai
Tampilkan CTA Setup Materi > Pilih Sesi > Isi Materi Pertemuan > Simpan
Simpan > Selesai


title Alur Tugas dan Penilaian
direction right

//Alur Tugas dan Penilaian
Alur Tugas dan Penilaian [color: grey] {
  Start [shape: circle]
  Guru Login [icon: gcp-auth, color: green]
  Beranda [icon: dashboard, color: purple]
  Ada Tugas Menunggu Dinilai? [shape: diamond, icon: file-text]
  Tidak Ada Tugas Menunggu [shape: rectangle, color: grey]
  Tampilkan Antrian Penilaian [color: purple]
  Guru Pilih Tugas Dari Antrian [color: green]
  Tampilkan Grid Nilai Semua Siswa [color: purple]
  Guru Input Nilai Massal [color: green]
  Simpan Nilai [color: green]
  Sistem Auto Publish Nilai Ke Siswa [color: green]
  Selesai [shape: circle]
}

Start > Guru Login
Guru Login > Beranda
Beranda > Ada Tugas Menunggu Dinilai?
Ada Tugas Menunggu Dinilai? > Tampilkan Antrian Penilaian: Yes
Ada Tugas Menunggu Dinilai? > Tidak Ada Tugas Menunggu: No
Tidak Ada Tugas Menunggu > Selesai
Tampilkan Antrian Penilaian > Guru Pilih Tugas Dari Antrian > Tampilkan Grid Nilai Semua Siswa > Guru Input Nilai Massal > Simpan Nilai
Simpan Nilai > Sistem Auto Publish Nilai Ke Siswa
Sistem Auto Publish Nilai Ke Siswa > Selesai


// Alur Pengelolaan Tugas (Buat, Ubah, Hapus)
title Alur Pengelolaan Tugas
direction right

Alur Pengelolaan Tugas [color: grey] {
  Start [shape: circle]
  Guru Login [color: green]
  Beranda [color: purple]
  Masuk Menu Tugas [color: green]
  Tampilkan List Tugas [color: purple]
  Action Tugas [shape: diamond]
  
  Klik Buat Tugas [color: green]
  Klik Ubah Tugas [color: orange]
  Klik Hapus Tugas [color: red]
  
  Konfirmasi Hapus [shape: diamond]
  
  Isi Form Judul Instruksi Deadline [color: green]
  Simpan [color: green]
  Tugas Langsung Aktif [color: green]
  Selesai [shape: circle]
}

Start > Guru Login
Guru Login > Beranda
Beranda > Masuk Menu Tugas
Masuk Menu Tugas > Tampilkan List Tugas
Tampilkan List Tugas > Action Tugas

Action Tugas > Klik Buat Tugas: Baru
Action Tugas > Klik Ubah Tugas: Edit
Action Tugas > Klik Hapus Tugas: Hapus

Klik Buat Tugas > Isi Form Judul Instruksi Deadline
Klik Ubah Tugas > Isi Form Judul Instruksi Deadline
Isi Form Judul Instruksi Deadline > Simpan
Simpan > Tugas Langsung Aktif > Selesai

Klik Hapus Tugas > Konfirmasi Hapus
Konfirmasi Hapus > Tampilkan List Tugas: Batal
Konfirmasi Hapus > Selesai: Ya Hapus



title Alur Absensi Cepat dari Beranda
direction right

Alur Absensi Cepat [color: grey] {
  Start [shape: circle]
  Guru Login [color: green]
  Beranda [color: purple]
  Klik Shortcut Absensi Hari Ini [color: green]
  Pilih Kelas [color: green]
  Tampilkan Siswa [color: purple]
  Isi Absensi [color: green]
  Simpan [color: green]
  Selesai [shape: circle]
}

Start > Guru Login
Guru Login > Beranda
Beranda > Klik Shortcut Absensi Hari Ini
Klik Shortcut Absensi Hari Ini > Pilih Kelas
Pilih Kelas > Tampilkan Siswa
Tampilkan Siswa > Isi Absensi > Simpan > Selesai



// Alur Pengelolaan Ujian (Termasuk Ambil Soal Lama & Edit/Hapus)
title Alur Pengelolaan Ujian
direction right

Alur Pengelolaan Ujian [color: grey] {
  Start [shape: circle]
  Guru Login [color: green]
  Beranda [color: purple]
  Klik Menu Ujian [color: green]
  Pilih Kelas [color: green]
  Tampilkan List Ujian [color: purple]
  
  Action Ujian [shape: diamond]
  Klik Buat Ujian [color: green]
  Klik Ubah Ujian [color: orange]
  Klik Hapus Ujian [color: red]
  
  Konfirmasi Hapus [shape: diamond]
  
  Isi Judul Instruksi Waktu [color: green]
  
  Metode Input Soal [shape: diamond]
  Tulis Soal Baru [color: green]
  Ambil Dari Ujian Lama [color: blue]
  
  Simpan [color: green]
  Ujian Aktif [color: purple]
  Selesai [shape: circle]
}

Start > Guru Login
Guru Login > Beranda
Beranda > Klik Menu Ujian
Klik Menu Ujian > Pilih Kelas
Pilih Kelas > Tampilkan List Ujian
Tampilkan List Ujian > Action Ujian

Action Ujian > Klik Buat Ujian: Baru
Action Ujian > Klik Ubah Ujian: Edit
Action Ujian > Klik Hapus Ujian: Hapus

Klik Buat Ujian > Isi Judul Instruksi Waktu
Klik Ubah Ujian > Isi Judul Instruksi Waktu
Isi Judul Instruksi Waktu > Metode Input Soal

Metode Input Soal > Tulis Soal Baru: Manual
Metode Input Soal > Ambil Dari Ujian Lama: Copy Paste
Tulis Soal Baru > Simpan
Ambil Dari Ujian Lama > Simpan

Simpan > Ujian Aktif > Selesai

Klik Hapus Ujian > Konfirmasi Hapus
Konfirmasi Hapus > Selesai: Ya Hapus
Konfirmasi Hapus > Tampilkan List Ujian: Batal


title Alur Review Hasil Ujian
direction right

Alur Review Hasil Ujian [color: grey] {
  Start [shape: circle]
  Guru Login [color: green]
  Beranda [color: purple]
  Klik Menu Ujian [color: green]
  Pilih Kelas [color: green]
  Pilih Ujian [color: green]
  Tampilkan Hasil Siswa [color: purple]
  Guru Review Nilai [color: green]
  Simpan Nilai [color: green]
  Selesai [shape: circle]
}

Start > Guru Login
Guru Login > Beranda
Beranda > Klik Menu Ujian
Klik Menu Ujian > Pilih Kelas
Pilih Kelas > Pilih Ujian
Pilih Ujian > Tampilkan Hasil Siswa
Tampilkan Hasil Siswa > Guru Review Nilai > Simpan Nilai > Selesai


title Alur Eksplorasi Kelas
direction right

Alur Kelas [color: grey] {
  Start [shape: circle]
  Guru Login [color: green]
  Beranda [color: purple]
  Klik Menu Kelas [color: green]
  Tampilkan List Kelas [color: purple]
  Pilih Kelas [color: green]
  Lihat Materi Tugas Sesi [color: purple]
  Selesai [shape: circle]
}

Start > Guru Login
Guru Login > Beranda
Beranda > Klik Menu Kelas
Klik Menu Kelas > Tampilkan List Kelas
Tampilkan List Kelas > Pilih Kelas
Pilih Kelas > Lihat Materi Tugas Sesi > Selesai