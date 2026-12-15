// Use Case Diagram: Sivara LMS Modul Guru
title Use Case Sivara LMS Modul Guru
direction right

Guru [icon: user, color: green]

Sistem Sivara LMS [icon: server, color: purple] {
  
  Modul Beranda [color: grey] {
    Akses Beranda [icon: home, shape: rectangle]
    Shortcut Absensi [icon: zap, shape: rectangle, color: yellow]
    Antrian Penilaian [icon: list, shape: rectangle]
  }
  
  Modul Akademik [color: grey] {
    Kelola Absensi [icon: calendar, shape: rectangle]
    Persiapan Materi [icon: book-open, shape: rectangle]
  }
  
  Modul Evaluasi [color: grey] {
    Kelola Tugas [icon: file-text, shape: rectangle]
    Kelola Ujian [icon: edit-3, shape: rectangle]
    Input Nilai Massal [icon: check-square, shape: rectangle]
  }
  
  Fitur Utilitas [color: grey] {
    Copy Ujian Lama [icon: copy, shape: rectangle, color: blue]
    Ubah Hapus Data [icon: trash-2, shape: rectangle, color: red]
  }
  
}

// Interaksi Utama
Guru > Akses Beranda
Guru > Kelola Absensi
Guru > Persiapan Materi
Guru > Kelola Tugas
Guru > Kelola Ujian

// Flow Beranda
Akses Beranda > Shortcut Absensi: klik
Akses Beranda > Antrian Penilaian: klik

// Relasi Modul
Shortcut Absensi > Kelola Absensi: alur
Antrian Penilaian > Input Nilai Massal: alur

Kelola Tugas > Input Nilai Massal: proses utama
Kelola Tugas > Ubah Hapus Data: ubah tugas

Kelola Ujian > Copy Ujian Lama: metode alternatif
Kelola Ujian > Ubah Hapus Data: ubah ujian
