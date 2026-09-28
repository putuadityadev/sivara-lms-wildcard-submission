import { DataSource } from 'typeorm';

async function seedPjok7J() {
  const ds = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5434,
    username: 'postgres',
    password: 'root',
    database: 'sivara_tenant_spensixkita',
  });

  await ds.initialize();
  console.log('Connected to DB');

  // 1. Get Class 7-J
  const classes = await ds.query(
    `SELECT id, name, level FROM classes WHERE name ILIKE '%7%j%' OR name ILIKE '%7-j%'`,
  );
  console.log('Class found:', classes);
  if (!classes.length) {
    throw new Error('Class 7J not found');
  }
  const classId = classes[0].id;

  // 2. Get PJOK Subjects
  const subjects = await ds.query(
    `SELECT id, code, name FROM subjects WHERE name ILIKE '%PJOK%' OR code ILIKE '%PJK%'`,
  );
  console.log('PJOK subjects found:', subjects);

  // Both 'PJOK-7' and 'PJK-07' might be selected by user, so let's identify both or the one named 'PJOK Kelas 7'
  const subjectPjok7 = subjects.find((s: any) => s.name === 'PJOK Kelas 7') || subjects[0];
  console.log('Using subject:', subjectPjok7);

  // 3. Get Teacher (Pak Dodi or teacher user)
  const teachers = await ds.query(
    `SELECT id, full_name, email, role FROM users WHERE (full_name ILIKE '%dodi%' OR role = 'TEACHER') AND is_active = true ORDER BY (full_name ILIKE '%dodi%') DESC LIMIT 5`,
  );
  console.log('Teachers found:', teachers);
  const teacherId = teachers[0]?.id;

  // 4. Get active Academic Year
  const academicYears = await ds.query(
    `SELECT id, name, is_active FROM academic_years WHERE is_active = true LIMIT 1`,
  );
  console.log('Active academic year:', academicYears);
  const academicYearId = academicYears[0]?.id;

  // 5. Check or create Course for Kelas 7-J with PJOK
  // We can create for subjectPjok7 ('PJOK Kelas 7') and also if 'PJK-07' exists, we can ensure both or at least 'PJOK Kelas 7' has course!
  const pjokSubjectsToLink = subjects.filter((s: any) => s.name === 'PJOK Kelas 7' || s.code === 'PJK-07');
  
  for (const subj of pjokSubjectsToLink) {
    let existingCourse = await ds.query(
      `SELECT id, name FROM courses WHERE class_id = $1 AND subject_id = $2`,
      [classId, subj.id],
    );

    let courseId: string;
    if (existingCourse.length > 0) {
      courseId = existingCourse[0].id;
      console.log(`Course already exists for ${subj.name}: ${courseId}`);
      await ds.query(
        `UPDATE courses SET teacher_id = $1, academic_year_id = $2, status = 'ACTIVE' WHERE id = $3`,
        [teacherId, academicYearId, courseId]
      );
    } else {
      const inserted = await ds.query(
        `INSERT INTO courses (name, description, class_id, subject_id, teacher_id, academic_year_id, status, total_planned_sessions, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'ACTIVE', 14, NOW(), NOW())
         RETURNING id, name`,
        [
          `PJOK Kelas 7-J`,
          `Mata Pelajaran Pendidikan Jasmani, Olahraga, dan Kesehatan untuk Rombel Kelas 7-J Semester Gasal 2026/2027`,
          classId,
          subj.id,
          teacherId,
          academicYearId,
        ],
      );
      courseId = inserted[0].id;
      console.log(`Created course for ${subj.name}: ${courseId}`);
    }

    // 6. Get students enrolled in 7-J
    const enrollments = await ds.query(
      `SELECT student_id FROM class_enrollments WHERE class_id = $1`,
      [classId],
    );
    console.log(`Found ${enrollments.length} enrolled students in Kelas 7-J`);

    // 7. Seed 14 Sessions for this course
    const sessionsData = [
      {
        num: 1,
        title: 'Aktivitas Kebugaran Jasmani',
        topic: 'Aktivitas Kebugaran Jasmani & Komponen Daya Tahan',
        description: 'Peserta didik mampu mempraktikkan aktivitas latihan kebugaran jasmani terkait kesehatan (daya tahan aerobik, kekuatan otot, dan kelenturan) serta memahami pentingnya pengukuran denyut nadi istirahat dan pemulihan.',
        learningObjectives: '1. Menjelaskan konsep daya tahan kardiovaskular.\n2. Melakukan tes lari bolak-balik (shuttle run).\n3. Menghitung denyut nadi setelah aktivitas fisik.',
        date: '2026-08-04',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Lapangan Olahraga Utama',
        status: 'COMPLETED',
        journalNotes: 'Pembelajaran materi kebugaran jasmani berjalan sangat tertib dan dinamis. Peserta didik melakukan pemanasan terstruktur, dilanjutkan pengukuran denyut nadi awal (resting heart rate). Seluruh siswa antusias menyelesaikan pos sirkuit latihan (push up, sit up, shuttle run, dan jumping jack). Tidak ada insiden cedera, evaluasi menunjukkan 90% siswa memenuhi standar kebugaran aerobik fase D.',
      },
      {
        num: 2,
        title: 'Komponen Daya Tahan Kardiovaskular & Sirkuit Training',
        topic: 'Daya Tahan Kardiovaskular & Sirkuit Training',
        description: 'Peserta didik mempraktikkan latihan sirkuit 5 pos untuk meningkatkan kapasitas VO2Max dan daya tahan kerja otot besar.',
        learningObjectives: 'Meningkatkan daya tahan kardiorespiratori melalui sirkuit training beregu.',
        date: '2026-08-11',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Lapangan Olahraga Utama',
        status: 'COMPLETED',
        journalNotes: 'Pelaksanaan sirkuit training 5 pos (skipping, burpee, mountain climber, plank, lari zig-zag). Peserta didik bergantian mencatat waktu putaran kelompok. Refleksi akhir difokuskan pada manajemen hidrasi saat berolahraga.',
      },
      {
        num: 3,
        title: 'Latihan Kekuatan Otot & Kelentukan Tubuh',
        topic: 'Kekuatan dan Fleksibilitas Otot',
        description: 'Latihan kalistenik dasar berpasangan dan peregangan statis-dinamis untuk mengoptimalkan mobilitas persendian.',
        learningObjectives: 'Melatih postur tubuh yang benar melalui gerakan inti otot perut dan punggung.',
        date: '2026-08-18',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Lapangan Olahraga Utama',
        status: 'COMPLETED',
        journalNotes: 'Latihan penguatan otot inti (core strength) dan fleksibilitas panggul. Siswa menunjukkan kerjasama berpasangan yang suportif. Diakhiri dengan pendinginan relaksasi pernapasan.',
      },
      {
        num: 4,
        title: 'Pengukuran Kebugaran Jasmani Remaja (TKJI Fase D)',
        topic: 'Tes Kebugaran Jasmani Indonesia Remaja',
        description: 'Pengambilan data kebugaran berkala menggunakan baterai tes TKJI untuk kategori umur 13-15 tahun.',
        learningObjectives: 'Mengukur dan mengkategorikan tingkat kebugaran jasmani pribadi ke dalam norma baku nasional.',
        date: '2026-08-25',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Lapangan Olahraga Utama',
        status: 'COMPLETED',
        journalNotes: 'Tes TKJI berlangsung lancar. Item tes meliputi sprint 50m, gantung siku tekuk, baring duduk 60 detik, loncat tegak (vertical jump), dan lari 800m. Hasil rekapitulasi dicatat pada lembar kerja siswa.',
      },
      {
        num: 5,
        title: 'Senam Lantai: Gerak Dasar & Prosedur Keselamatan',
        topic: 'Senam Lantai (Floor Exercise)',
        description: 'Pengenalan matras, teknik mendarat, tumpuan telapak tangan, dan mitigasi benturan leher pada senam lantai.',
        learningObjectives: 'Memahami kaidah keselamatan gerak akrobatik dasar sebelum melakukan gulingan.',
        date: '2026-09-01',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Aula / Gedung Serbaguna',
        status: 'COMPLETED',
        journalNotes: 'Pertemuan perdana senam lantai di aula sekolah dengan 6 set matras standar. Penekanan pada posisi dagu menempel di dada untuk proteksi tengkuk.',
      },
      {
        num: 6,
        title: 'Senam Lantai: Praktik Guling Depan (Forward Roll)',
        topic: 'Senam Lantai: Guling Depan',
        description: 'Praktik gerakan guling depan dari awalan jongkok dan berdiri dengan bantuan asistensi guru.',
        learningObjectives: 'Melakukan gerakan guling depan dengan lintasan lurus dan kembali ke posisi jongkok seimbang.',
        date: '2026-09-08',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Aula / Gedung Serbaguna',
        status: 'IN_PROGRESS',
        journalNotes: 'Praktik mandiri forward roll. Sebagian besar siswa sudah mampu mendarat dengan punggung atas tanpa menumpu pada ubun-ubun.',
      },
      {
        num: 7,
        title: 'Senam Lantai: Praktik Guling Belakang (Backward Roll)',
        topic: 'Senam Lantai: Guling Belakang',
        description: 'Tahap penolakan tangan di samping telinga dan dorongan kaki ke belakang saat guling belakang.',
        learningObjectives: 'Menguasai tolakan tangan secara simultan untuk mengangkat beban panggul ke posisi berdiri.',
        date: '2026-09-15',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Aula / Gedung Serbaguna',
        status: 'PLANNED',
        journalNotes: null,
      },
      {
        num: 8,
        title: 'Senam Lantai: Rangkaian Variasi Guling Depan & Belakang',
        topic: 'Kombinasi Rangkaian Senam Lantai',
        description: 'Merangkai dua gerakan senam berkesinambungan dengan memperhatikan estetika kelenturan dan keseimbangan.',
        learningObjectives: 'Mempresentasikan kombinasi guling depan dilanjutkan guling belakang dengan sikap akhir sempurna.',
        date: '2026-09-22',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Aula / Gedung Serbaguna',
        status: 'PLANNED',
        journalNotes: null,
      },
      {
        num: 9,
        title: 'Asesmen Formatif Tengah Semester & Review Keterampilan',
        topic: 'Asesmen Tengah Semester PJOK',
        description: 'Ujian unjuk kerja keterampilan motorik kebugaran jasmani dan senam lantai.',
        learningObjectives: 'Menguji performa fisik dan pemahaman teknis peserta didik semester berjalan.',
        date: '2026-09-29',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Lapangan Olahraga Utama',
        status: 'PLANNED',
        journalNotes: null,
      },
      {
        num: 10,
        title: 'Aktivitas Gerak Berirama: Pola Langkah & Keselarasan Ketukan',
        topic: 'Aktivitas Gerak Berirama (SKJ / Senam Kreasi)',
        description: 'Eksplorasi langkah tunggal (single step), langkah ganda (double step), dan v-step mengikuti tempo musik.',
        learningObjectives: 'Menyelaraskan gerak kaki dengan irama ketukan musik 4/4 secara harmonis.',
        date: '2026-10-06',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Lapangan Olahraga Utama',
        status: 'PLANNED',
        journalNotes: null,
      },
      {
        num: 11,
        title: 'Gerak Berirama: Kombinasi Ayunan Lengan & Formasi Beregu',
        topic: 'Senam Irama Formasi Beregu',
        description: 'Menciptakan koreografi senam irama 8 hitungan bersama kelompok regu kelas.',
        learningObjectives: 'Membangun kerjasama tim dalam merancang formasi variasi senam kreasi berirama.',
        date: '2026-10-13',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Lapangan Olahraga Utama',
        status: 'PLANNED',
        journalNotes: null,
      },
      {
        num: 12,
        title: 'Pola Makan Bergizi Seimbang & Hidup Sehat Remaja',
        topic: 'Edukasi Gizi & Aktivitas Fisik Sehat',
        description: 'Kajian konsep "Isi Piringku", angka kecukupan kalori atlet pelajar, dan bahaya makanan ultra-proses.',
        learningObjectives: 'Menyusun rencana menu harian sehat pendukung aktivitas fisik berintensitas sedang-tinggi.',
        date: '2026-10-20',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Ruang Kelas 7-J',
        status: 'PLANNED',
        journalNotes: null,
      },
      {
        num: 13,
        title: 'Pencegahan Cedera Olahraga & Pertolongan Pertama (RICE)',
        topic: 'P3K Olahraga & Manajemen Cedera',
        description: 'Simulasi penanganan keseleo pergelangan kaki dan kram otot dengan protokol Rest, Ice, Compression, Elevation.',
        learningObjectives: 'Mempraktikkan teknik kompres es dan pembalutan perban elastis pada cidera sendi.',
        date: '2026-10-27',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Ruang Kelas 7-J',
        status: 'PLANNED',
        journalNotes: null,
      },
      {
        num: 14,
        title: 'Uji Kompetensi Keterampilan Gerak & Refleksi Semester',
        topic: 'Uji Akhir Semester KBM PJOK',
        description: 'Penilaian portofolio kebugaran akhir semester dan refleksi capaian profil pelajar Pancasila raga sehat mandiri.',
        learningObjectives: 'Mengevaluasi peningkatan daya tahan dan keterampilan fisik selama 14 sesi tatap muka.',
        date: '2026-11-03',
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: 'Lapangan Olahraga Utama',
        status: 'PLANNED',
        journalNotes: null,
      },
    ];

    for (const sess of sessionsData) {
      const existingSess = await ds.query(
        `SELECT id FROM course_sessions WHERE course_id = $1 AND session_number = $2`,
        [courseId, sess.num],
      );

      let sessionId: string;
      if (existingSess.length > 0) {
        sessionId = existingSess[0].id;
        await ds.query(
          `UPDATE course_sessions 
           SET title = $1, topic = $2, description = $3, learning_objectives = $4,
               date = $5, start_time = $6, end_time = $7, room = $8, status = $9,
               journal_notes = $10, completed_at = $11, updated_at = NOW()
           WHERE id = $12`,
          [
            sess.title,
            sess.topic,
            sess.description,
            sess.learningObjectives,
            sess.date,
            sess.startTime,
            sess.endTime,
            sess.room,
            sess.status,
            sess.journalNotes,
            sess.status === 'COMPLETED' ? `${sess.date} 09:15:00` : null,
            sessionId,
          ],
        );
      } else {
        const ins = await ds.query(
          `INSERT INTO course_sessions (course_id, session_number, title, topic, description, learning_objectives, date, start_time, end_time, room, status, journal_notes, completed_at, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW())
           RETURNING id`,
          [
            courseId,
            sess.num,
            sess.title,
            sess.topic,
            sess.description,
            sess.learningObjectives,
            sess.date,
            sess.startTime,
            sess.endTime,
            sess.room,
            sess.status,
            sess.journalNotes,
            sess.status === 'COMPLETED' ? `${sess.date} 09:15:00` : null,
          ],
        );
        sessionId = ins[0].id;
      }

      // If session is COMPLETED (Sessions 1-5), seed attendances for all enrolled students
      if (sess.status === 'COMPLETED' && enrollments.length > 0) {
        console.log(`Seeding attendances for session ${sess.num} (${sessionId})...`);
        for (let i = 0; i < enrollments.length; i++) {
          const studentId = enrollments[i].student_id;
          // Determine status: mostly PRESENT, 1 SICK, 1 EXCUSED
          let attStatus = 'PRESENT';
          let notes: string | null = null;
          if (i === 1) {
            attStatus = 'SICK';
            notes = 'Surat keterangan dokter (demam)';
          } else if (i === 2 && sess.num === 1) {
            attStatus = 'EXCUSED';
            notes = 'Izin ada upacara keagamaan di pura keluarga';
          }

          const existingAtt = await ds.query(
            `SELECT id FROM attendances WHERE session_id = $1 AND student_id = $2`,
            [sessionId, studentId],
          );

          if (existingAtt.length > 0) {
            await ds.query(
              `UPDATE attendances SET status = $1, notes = $2, marked_by = $3, marked_at = $4, updated_at = NOW() WHERE id = $5`,
              [attStatus, notes, teacherId, `${sess.date} 07:35:00`, existingAtt[0].id],
            );
          } else {
            await ds.query(
              `INSERT INTO attendances (session_id, student_id, status, notes, marked_by, marked_at, created_at, updated_at)
               VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
              [sessionId, studentId, attStatus, notes, teacherId, `${sess.date} 07:35:00`],
            );
          }
        }
      }

      // Link real materials to sessions (Sesi 1, 2, 5, 6, 10)
      let materialIds: string[] = [];
      if (sess.num === 1) {
        materialIds = ['bd0cea29-3d1f-4cee-969c-4092dc43fe4b'];
      } else if (sess.num === 2) {
        materialIds = ['3081833d-aceb-482e-8304-32cec8252f19'];
      } else if (sess.num === 5 || sess.num === 6) {
        materialIds = ['2c0733d1-35fc-40e8-b392-3ca9420e32b6'];
      } else if (sess.num === 10) {
        materialIds = ['0b03cb27-ffc3-40e3-95a5-b50bcad78264'];
      }

      for (let i = 0; i < materialIds.length; i++) {
        const matId = materialIds[i];
        const existingSm = await ds.query(
          `SELECT id FROM session_materials WHERE session_id = $1 AND material_id = $2`,
          [sessionId, matId],
        );
        if (existingSm.length === 0) {
          await ds.query(
            `INSERT INTO session_materials (id, session_id, material_id, sort_order, created_at)
             VALUES (gen_random_uuid(), $1, $2, $3, NOW())`,
            [sessionId, matId, i],
          );
        }
      }
    }
  }

  console.log('Successfully seeded PJOK Kelas 7-J course, 14 sessions, materials, and attendances!');
  await ds.destroy();
}

seedPjok7J().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
