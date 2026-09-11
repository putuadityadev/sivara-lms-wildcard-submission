import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Avatar from '@mui/material/Avatar';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// project imports
import MainCard from 'ui-component/cards/MainCard';
import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import SessionAgenda from './SessionAgenda';
import TeacherTodoFloating from './TeacherTodoFloating';
import MaterialsTab from './MaterialsTab';
import AssignmentsTab from './AssignmentsTab';
import useConfig from 'hooks/useConfig';
import ClassGrid from 'ui-component/cards/ClassGrid';
import { getMyCoursesApi, getCourseWithStudentsApi } from 'api/courses';
import { formatCourseScheduleTime, isCourseScheduledToday } from 'utils/courseScheduleUtils';
import {
  ScienceIllustration,
  MathIllustration,
  LanguageIllustration,
  HistoryIllustration,
  GeographyIllustration,
  ArtIllustration,
  TechIllustration,
  SportsIllustration,
  SocialIllustration,
  GeneralIllustration
} from 'ui-component/illustrations/SubjectIllustrations';

// assets
import {
  IconClock,
  IconSearch,
  IconEye
} from '@tabler/icons-react';

// Helper to get matching subject illustration
function getSubjectIllustration(subjectName = '') {
  const name = subjectName.toLowerCase();
  if (name.includes('ipa') || name.includes('sains') || name.includes('alam') || name.includes('fisika') || name.includes('kimia') || name.includes('biologi') || name.includes('science')) {
    return <ScienceIllustration />;
  }
  if (name.includes('matematika') || name.includes('math') || name.includes('aljabar') || name.includes('kalkulus')) {
    return <MathIllustration />;
  }
  if (name.includes('bahasa') || name.includes('indonesia') || name.includes('inggris') || name.includes('literatur') || name.includes('language')) {
    return <LanguageIllustration />;
  }
  if (name.includes('sejarah') || name.includes('history') || name.includes('arkaeologi')) {
    return <HistoryIllustration />;
  }
  if (name.includes('geografi') || name.includes('geography') || name.includes('bumi') || name.includes('peta')) {
    return <GeographyIllustration />;
  }
  if (name.includes('seni') || name.includes('budaya') || name.includes('art') || name.includes('musik') || name.includes('gambar')) {
    return <ArtIllustration />;
  }
  if (name.includes('komputer') || name.includes('informatika') || name.includes('tech') || name.includes('coding') || name.includes('programming')) {
    return <TechIllustration />;
  }
  if (name.includes('olahraga') || name.includes('penjas') || name.includes('pjok') || name.includes('sports') || name.includes('fisik')) {
    return <SportsIllustration />;
  }
  if (name.includes('sosial') || name.includes('ips') || name.includes('sosiologi') || name.includes('ekonomi') || name.includes('hukum')) {
    return <SocialIllustration />;
  }
  return <GeneralIllustration />;
}

// Custom illustrations for page metrics (No animation, styled like NoScheduleIllustration)
const StudentIllustration = ({ color, orangeColor }) => (
  <svg width="60" height="60" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={color.main} opacity="0.06" />
    <circle cx="24" cy="40" r="16" fill={orangeColor} opacity="0.04" />
    <circle cx="50" cy="20" r="2" fill={orangeColor} opacity="0.8" />
    <circle cx="14" cy="24" r="1.5" fill={color.main} opacity="0.6" />
    <ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <rect x="18" y="16" width="28" height="32" rx="5" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <path d="M18 21C18 18.2386 20.2386 16 23 16H41C43.7614 16 46 18.2386 46 21V24H18V21Z" fill={color.main} />
    <circle cx="32" cy="31" r="5" fill={color.main} opacity="0.2" />
    <path d="M25 43C25 39 29 38 32 38C35 38 39 39 39 43V45H25V43Z" fill={color.main} opacity="0.2" />
    <g transform="translate(38, 30)">
      <circle cx="8" cy="8" r="9" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="7" fill={orangeColor} />
      <path d="M5 8.5L7 10.5L11 6.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

const AttendanceIllustration = ({ color, orangeColor }) => (
  <svg width="60" height="60" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={color.main} opacity="0.06" />
    <circle cx="40" cy="24" r="16" fill={orangeColor} opacity="0.04" />
    <circle cx="16" cy="44" r="1.5" fill={color.main} opacity="0.6" />
    <ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <rect x="18" y="16" width="28" height="32" rx="5" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <path d="M18 21C18 18.2386 20.2386 16 23 16H41C43.7614 16 46 18.2386 46 21V24H18V21Z" fill={color.main} />
    <rect x="23" y="13" width="2.5" height="5" rx="1" fill={color.light} />
    <rect x="38.5" y="13" width="2.5" height="5" rx="1" fill={color.light} />
    <rect x="23" y="29" width="5" height="4" rx="1" fill="#E3E8EF" />
    <rect x="30" y="29" width="5" height="4" rx="1" fill="#E3E8EF" />
    <rect x="37" y="29" width="5" height="4" rx="1" fill="#E3E8EF" />
    <rect x="23" y="36" width="5" height="4" rx="1" fill="#E3E8EF" />
    <rect x="30" y="36" width="5" height="4" rx="1" fill="#E3E8EF" />
    <g transform="translate(34, 30)">
      <circle cx="12" cy="12" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="8" fill={orangeColor} />
      <path d="M9 12.5L11 14.5L15 10.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

const BookIllustration = ({ color, orangeColor }) => (
  <svg width="60" height="60" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={color.main} opacity="0.06" />
    <circle cx="44" cy="36" r="14" fill={orangeColor} opacity="0.04" />
    <circle cx="20" cy="16" r="2" fill={orangeColor} opacity="0.8" />
    <ellipse cx="32" cy="52" rx="18" ry="2.5" fill="#121926" opacity="0.08" />
    <rect x="22" y="16" width="24" height="32" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <path d="M22 16H27V48H22V16Z" fill={color.main} opacity="0.2" />
    <g transform="translate(-4, 4)">
      <rect x="22" y="16" width="24" height="32" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <path d="M22 16H27V48H22V16Z" fill={color.main} />
      <rect x="31" y="24" width="10" height="2" rx="1" fill="#E3E8EF" />
      <rect x="31" y="29" width="7" height="2" rx="1" fill="#E3E8EF" />
      <rect x="31" y="34" width="9" height="2" rx="1" fill="#E3E8EF" />
    </g>
    <g transform="translate(36, 32)">
      <circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="8" fill={orangeColor} />
      <path d="M7 10H13M10 7V13" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  </svg>
);

const TaskIllustration = ({ color, orangeColor }) => (
  <svg width="60" height="60" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={color.main} opacity="0.06" />
    <circle cx="20" cy="24" r="16" fill={orangeColor} opacity="0.04" />
    <circle cx="48" cy="48" r="2" fill={color.main} opacity="0.7" />
    <ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <rect x="18" y="18" width="28" height="30" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <path d="M28 15H36V19H28V15Z" fill={color.main} />
    <circle cx="32" cy="17" r="1" fill="#FFFFFF" />
    <rect x="23" y="26" width="18" height="2.5" rx="1" fill="#E3E8EF" />
    <rect x="23" y="32" width="13" height="2.5" rx="1" fill="#E3E8EF" />
    <rect x="23" y="38" width="16" height="2.5" rx="1" fill="#E3E8EF" />
    <g transform="translate(36, 28)">
      <circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="8" fill={orangeColor} />
      <path d="M7 11L9.5 13L13 7.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

// ==============================|| CLASSES PAGE ||============================== //

export default function ClassesPage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const navigate = useNavigate();

  // State Management
  const [classesList, setClassesList] = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [selectedClass, setSelectedClass] = useState(null);
  const [classSearchQuery, setClassSearchQuery] = useState('');
  
  // Real API Integration: Load courses taught by teacher
  useEffect(() => {
    let isMounted = true;
    async function loadTeacherCourses() {
      try {
        setLoadingClasses(true);
        const courses = await getMyCoursesApi();
        if (!isMounted) return;
        if (Array.isArray(courses) && courses.length > 0) {
          const transformed = courses.map((c) => ({
            id: c.id,
            name: c.name,
            subject: c.subject?.name || 'PJOK',
            time: formatCourseScheduleTime(c.schedules),
            hasScheduleToday: isCourseScheduledToday(c.schedules),
            totalStudents: c.class?.current_students || c.totalStudents || 32,
            attendanceRate: '96%',
            materiProgress: { current: c.completedSessions || 0, total: c.total_planned_sessions || c.totalSessions || 14 },
            assignmentsCount: c.assignmentsCount || 0,
            students: c.students || [],
            sessions: c.sessions || [],
            materials: c.materials || [],
            assignments: c.assignments || []
          }));
          setClassesList(transformed);
        } else {
          setClassesList([]);
        }
      } catch (e) {
        console.error('Error loading teacher courses:', e);
        if (isMounted) setClassesList([]);
      } finally {
        if (isMounted) setLoadingClasses(false);
      }
    }
    loadTeacherCourses();
    return () => {
      isMounted = false;
    };
  }, []);

  // Tab State for Class Details
  const [activeTab, setActiveTab] = useState(0);

  // Search Queries inside Details
  const [materiSearchQuery, setMateriSearchQuery] = useState('');
  const [siswaSearchQuery, setSiswaSearchQuery] = useState('');

  // Dialog States
  const [isRangkumanOpen, setIsRangkumanOpen] = useState(false);
  const [activeSessionSummary, setActiveSessionSummary] = useState(null);

  const [isAddTugasOpen, setIsAddTugasOpen] = useState(false);
  const [newTugas, setNewTugas] = useState({ title: '', deadline: '', points: '100', instructions: '' });

  const [isStudentDetailOpen, setIsStudentDetailOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Toast notification state
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  // ---------------------------------------------------------------------------
  // Filtering Logic
  // ---------------------------------------------------------------------------
  const filteredClasses = useMemo(() => {
    return classesList.filter((c) =>
      c.name.toLowerCase().includes(classSearchQuery.toLowerCase()) ||
      c.subject.toLowerCase().includes(classSearchQuery.toLowerCase())
    );
  }, [classesList, classSearchQuery]);


  const filteredStudents = useMemo(() => {
    if (!selectedClass) return [];
    return selectedClass.students.filter((s) =>
      s.name.toLowerCase().includes(siswaSearchQuery.toLowerCase()) ||
      s.nis.includes(siswaSearchQuery)
    );
  }, [selectedClass, siswaSearchQuery]);

  const currentTodos = useMemo(() => {
    if (selectedClass) {
      const todos = [];

      // 1. Ungraded assignments check
      const activeAssignments = selectedClass.assignments?.filter((a) => a.status === 'Active') || [];
      activeAssignments.forEach((assignment) => {
        if (assignment.submittedCount > 0) {
          todos.push({
            id: `grade-${assignment.id}`,
            classId: selectedClass.id,
            type: 'grade',
            title: 'Penilaian Tugas Siswa',
            desc: `${assignment.submittedCount} tugas siswa pada "${assignment.title}" belum dinilai.`,
            actionLabel: 'Mulai Menilai',
            targetTab: 3 // Switch to Siswa & Nilai tab
          });
        }
      });

      // 2. Missing materials check
      if (selectedClass.materiProgress && selectedClass.materiProgress.current < selectedClass.materiProgress.total) {
        todos.push({
          id: 'upload-material',
          classId: selectedClass.id,
          type: 'material',
          title: 'Materi Belum Lengkap',
          desc: `Bahan ajar kelas baru diunggah ${selectedClass.materiProgress.current} dari ${selectedClass.materiProgress.total} bab.`,
          actionLabel: 'Unggah Materi',
          targetTab: 1 // Switch to Materi Ajar tab
        });
      }

      // 3. Active session check
      const activeSession = selectedClass.sessions?.find((s) => s.status === 'active');
      if (activeSession) {
        const isLiveToday = activeSession.isToday;
        todos.push({
          id: `attendance-${activeSession.id}`,
          classId: selectedClass.id,
          type: 'attendance',
          title: isLiveToday ? 'Presensi Sesi Hari Ini' : 'Presensi Sesi Berjalan',
          desc: isLiveToday
            ? `Pertemuan ${activeSession.number} (${activeSession.title}) sedang berlangsung hari ini.`
            : `Pertemuan ${activeSession.number} (${activeSession.title}) berstatus aktif dan belum selesai.`,
          actionLabel: 'Isi Presensi',
          targetTab: 0,
          isExternal: true,
          path: `/attendance?class=${selectedClass.id}&session=${activeSession.id}`
        });
      }

      return todos;
    }

    // Global / overview todos across all classes
    const todos = [];
    classesList.forEach((cls) => {
      const activeAssignments = cls.assignments?.filter((a) => a.status === 'Active') || [];
      activeAssignments.forEach((assignment) => {
        if (assignment.submittedCount > 0) {
          todos.push({
            id: `grade-${cls.id}-${assignment.id}`,
            classId: cls.id,
            type: 'grade',
            title: `Nilai Tugas: ${cls.name}`,
            desc: `${assignment.submittedCount} tugas siswa pada "${assignment.title}" belum dinilai.`,
            actionLabel: 'Buka & Nilai',
            targetTab: 3
          });
        }
      });

      if (cls.materiProgress && cls.materiProgress.current < cls.materiProgress.total) {
        todos.push({
          id: `material-${cls.id}`,
          classId: cls.id,
          type: 'material',
          title: `Unggah Materi: ${cls.name}`,
          desc: `Bahan ajar baru diunggah ${cls.materiProgress.current}/${cls.materiProgress.total} bab.`,
          actionLabel: 'Buka Materi',
          targetTab: 1
        });
      }

      const activeSession = cls.sessions?.find((s) => s.status === 'active');
      if (activeSession) {
        const isLiveToday = activeSession.isToday;
        todos.push({
          id: `attendance-${cls.id}-${activeSession.id}`,
          classId: cls.id,
          type: 'attendance',
          title: `Presensi: ${cls.name}`,
          desc: isLiveToday
            ? `Pertemuan ${activeSession.number} aktif hari ini.`
            : `Pertemuan ${activeSession.number} aktif (pertemuan tertunda).`,
          actionLabel: 'Isi Presensi',
          isExternal: true,
          path: `/attendance?class=${cls.id}&session=${activeSession.id}`
        });
      }
    });

    return todos;
  }, [selectedClass, classesList]);

  const handleTodoAction = (todo) => {
    if (todo.isExternal) {
      navigate(todo.path);
    } else {
      if (todo.classId && (!selectedClass || selectedClass.id !== todo.classId)) {
        const targetClass = classesList.find((c) => c.id === todo.classId);
        if (targetClass) {
          setSelectedClass(targetClass);
        }
      }
      if (todo.targetTab !== undefined) {
        setActiveTab(todo.targetTab);
      }
    }
  };

  // ---------------------------------------------------------------------------
  // Action Handlers
  // ---------------------------------------------------------------------------
  const handleSelectClass = async (cls) => {
    setSelectedClass(cls);
    setActiveTab(0);
    setMateriSearchQuery('');
    setSiswaSearchQuery('');

    try {
      const realSessions = await getCourseSessionsApi(cls.id);
      if (Array.isArray(realSessions) && realSessions.length > 0) {
        const formattedSessions = realSessions.map((s) => ({
          id: s.id,
          number: s.sessionNumber,
          title: s.topic || s.title || `Pertemuan ${s.sessionNumber}`,
          rawDate: s.date,
          date: s.date
            ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date(s.date))
            : `Sesi ${s.sessionNumber}`,
          status:
            s.status?.toLowerCase() === 'completed'
              ? 'completed'
              : s.status?.toLowerCase() === 'in_progress'
                ? 'active'
                : 'pending',
          isToday: isDateToday(s.date),
          summary:
            s.status?.toLowerCase() === 'completed'
              ? { Hadir: 30, Izin: 1, Sakit: 1, Alpa: 0 }
              : null,
          learningObjectives: s.learningObjectives,
          materials: s.materials || []
        }));

        setSelectedClass((prev) => {
          if (!prev || prev.id !== cls.id) return prev;
          const completedCount = formattedSessions.filter((fs) => fs.status === 'completed').length;
          return {
            ...prev,
            sessions: formattedSessions,
            materiProgress: {
              current: completedCount,
              total: formattedSessions.length
            }
          };
        });
      }
    } catch (err) {
      console.warn('Failed to load course sessions dynamically:', err);
    }

    try {
      const [studentsRes, attendanceSummaryRes] = await Promise.allSettled([
        getCourseWithStudentsApi(cls.id),
        getCourseAttendanceSummaryApi(cls.id)
      ]);

      const attMap = {};
      if (attendanceSummaryRes.status === 'fulfilled' && attendanceSummaryRes.value?.students) {
        attendanceSummaryRes.value.students.forEach((s) => {
          attMap[s.studentId] = s;
        });
      }

      let mappedStudents = [];
      if (studentsRes.status === 'fulfilled' && studentsRes.value?.enrolled_students?.length > 0) {
        mappedStudents = studentsRes.value.enrolled_students.map((s, idx) => {
          const att = attMap[s.id];
          return {
            id: s.id,
            nis: s.studentNumber || (4073 + idx).toString(),
            name: s.fullName || s.name || `Siswa ${idx + 1}`,
            attendanceRate: att ? `${att.attendancePercentage}%` : '100%',
            avgGrade: 85,
            gradeExam: 88,
            status: 'Aktif'
          };
        });
      } else if (attendanceSummaryRes.status === 'fulfilled' && attendanceSummaryRes.value?.students?.length > 0) {
        mappedStudents = attendanceSummaryRes.value.students.map((s, idx) => ({
          id: s.studentId,
          nis: s.idNumber || (4073 + idx).toString(),
          name: s.studentName,
          attendanceRate: `${s.attendancePercentage}%`,
          avgGrade: 85,
          gradeExam: 88,
          status: 'Aktif'
        }));
      }

      if (mappedStudents.length > 0) {
        setSelectedClass((prev) => {
          if (!prev || prev.id !== cls.id) return prev;
          return {
            ...prev,
            students: mappedStudents,
            totalStudents: mappedStudents.length
          };
        });
      }
    } catch (err) {
      console.warn('Failed to load students dynamically:', err);
    }
  };

  const handleBack = () => {
    setSelectedClass(null);
  };

  // Add Assignment Logic
  const handleSaveTugas = () => {
    if (!newTugas.title.trim()) {
      showToast('Judul tugas tidak boleh kosong!', 'error');
      return;
    }

    let formattedDeadline = newTugas.deadline || 'Senin depan, 23:59';
    if (newTugas.deadline) {
      try {
        const d = new Date(newTugas.deadline);
        if (!isNaN(d.getTime())) {
          formattedDeadline = `${d.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })} WIB`;
        }
      } catch {
        formattedDeadline = newTugas.deadline;
      }
    }

    const updatedAssignments = [
      ...selectedClass.assignments,
      {
        id: `a-${Date.now()}`,
        title: newTugas.title,
        deadline: formattedDeadline,
        submittedCount: 0,
        totalCount: selectedClass.totalStudents,
        status: 'Active'
      }
    ];

    const updatedClass = {
      ...selectedClass,
      assignments: updatedAssignments,
      assignmentsCount: selectedClass.assignmentsCount + 1
    };

    setSelectedClass(updatedClass);
    setClassesList(classesList.map((c) => (c.id === selectedClass.id ? updatedClass : c)));
    setIsAddTugasOpen(false);
    setNewTugas({ title: '', deadline: '', points: '100', instructions: '' });
    showToast('Tugas baru berhasil diterbitkan!', 'success');
  };

  const handleOpenStudentDetail = (student) => {
    setSelectedStudent(student);
    setIsStudentDetailOpen(true);
  };


  return (
    <Box sx={{ minHeight: '100%' }}>
      {/* 1. MAIN CLASSES GRID OVERVIEW */}
      {!selectedClass ? (
        <MainCard title="Pengelolaan Kelas">
          {/* Header Controls */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900' }}>
                Daftar Kelas yang Anda Ajar
              </Typography>
              <Typography variant="body2" sx={{ color: 'grey.600', mt: 0.5 }}>
                Pilih salah satu kelas di bawah ini untuk melihat detail pembelajaran, absensi, materi, dan tugas.
              </Typography>
            </Box>
            <TextField
              placeholder="Cari nama kelas atau mata pelajaran..."
              size="small"
              value={classSearchQuery}
              onChange={(e) => setClassSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <IconSearch size="18px" style={{ marginRight: '8px', color: theme.palette.grey[400] }} />
              }}
              sx={{ width: { xs: '100%', sm: '300px' } }}
            />
          </Box>

          {/* Reusable ClassGrid component for consistency and simplicity */}
          {loadingClasses ? (
            <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
              <LinearProgress sx={{ width: '50%', borderRadius: 2 }} />
            </Box>
          ) : filteredClasses.length > 0 ? (
            <ClassGrid
              classes={filteredClasses}
              onSelect={handleSelectClass}
              actionText="Masuk Kelas"
              showActiveState={false}
              showCoverImage={true}
            />
          ) : (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h4" sx={{ color: 'grey.500' }}>
                Tidak ada kelas yang cocok dengan kata kunci "{classSearchQuery}"
              </Typography>
            </Box>
          )}
        </MainCard>
      ) : (
        /* 2. DETAILED SINGLE CLASS DASHBOARD */
        <Box>
          {/* Integrated Breadcrumb Navigation */}
          <DetailBreadcrumb
            backText="Daftar Kelas"
            parentTitle="Kelas"
            parentPath="/classes"
            title={selectedClass.name}
            onBack={handleBack}
          />

          {/* Main Container Card: White Background, Full Width */}
          <MainCard content={false} sx={{ overflow: 'visible', bgcolor: 'background.paper', border: `1px solid ${theme.palette.grey[200]}`, boxShadow: '0 4px 12px rgba(0,0,0,0.01)' }}>
            
            {/* Banner Section inside MainCard (Google Classroom Style) */}
            <Box
              sx={{
                position: 'relative',
                height: { xs: '120px', sm: '130px' },
                width: '100%',
                overflow: 'hidden',
                borderTopLeftRadius: `${borderRadius}px`,
                borderTopRightRadius: `${borderRadius}px`
              }}
            >
              {/* Background Subject Illustration (stretched cover background) */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  '& > div': {
                    height: '100% !important'
                  },
                  '& svg': {
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }
                }}
              >
                {getSubjectIllustration(selectedClass.subject)}
              </Box>
              
              {/* Dark Gradient Overlay for text contrast */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(to right, rgba(0, 0, 0, 0.75) 0%, rgba(0, 0, 0, 0.45) 50%, rgba(0, 0, 0, 0.1) 100%)',
                  zIndex: 1
                }}
              />

              {/* Banner Details Text Overlay */}
              <Stack
                justifyContent="space-between"
                sx={{
                  position: 'relative',
                  zIndex: 2,
                  height: '100%',
                  p: { xs: 2, sm: 2.5 },
                  color: 'white'
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Chip
                    label={selectedClass.hasScheduleToday ? 'Ada Jadwal Hari Ini' : 'Tidak Ada Jadwal'}
                    sx={{
                      bgcolor: selectedClass.hasScheduleToday ? 'rgba(216, 67, 21, 0.9)' : 'rgba(255, 255, 255, 0.25)',
                      color: 'white',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      height: '24px',
                      backdropFilter: 'blur(4px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)'
                    }}
                  />
                </Box>
                <Box>
                  <Typography variant="h2" sx={{ fontWeight: 800, color: 'white', mb: 0.25, fontSize: { xs: '1.25rem', sm: '1.5rem' }, textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                    {selectedClass.name}
                  </Typography>
                  <Typography variant="subtitle2" sx={{ color: 'rgba(255, 255, 255, 0.9)', display: 'flex', alignItems: 'center', gap: 1, fontWeight: 500, fontSize: '0.8rem' }}>
                    <strong>{selectedClass.subject}</strong>
                    <span>•</span>
                    <IconClock size="14px" style={{ verticalAlign: 'middle' }} />
                    <span>{selectedClass.time}</span>
                  </Typography>
                </Box>
              </Stack>
            </Box>

            {/* Tab Navigation System directly attached under the banner */}
            <Box
              sx={{
                borderBottom: 1,
                borderColor: 'divider',
                px: { xs: 2, sm: 3 },
                pt: 0.5,
                position: 'sticky',
                top: 0,
                bgcolor: 'background.paper',
                zIndex: 1100
              }}
            >
              <Tabs
                value={activeTab}
                onChange={(e, newTab) => setActiveTab(newTab)}
                indicatorColor="primary"
                textColor="primary"
                aria-label="class details tabs"
                sx={{
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.925rem',
                    minHeight: '48px',
                    px: { xs: 2, sm: 3 }
                  }
                }}
              >
                <Tab label="Sesi & Pertemuan" id="class-tab-0" />
                <Tab label="Materi Ajar" id="class-tab-1" />
                <Tab label="Tugas Kelas" id="class-tab-2" />
                <Tab label="Siswa & Nilai" id="class-tab-3" />
              </Tabs>
            </Box>

            {/* TAB CONTENT PANELS CONTAINER */}
            <Box sx={{ p: 3 }}>

          {/* TAB CONTENT PANELS */}
          {/* TAB 0: SESI & TIMELINE PERTEMUAN */}
          {activeTab === 0 && (
            <SessionAgenda
              sessions={selectedClass.sessions}
              classId={selectedClass.id}
              onShowSummary={(session) => {
                setActiveSessionSummary(session);
                setIsRangkumanOpen(true);
              }}
              navigate={navigate}
            />
          )}

          {/* TAB 1: MATERI AJAR */}
          {activeTab === 1 && (
            <MaterialsTab
              classData={selectedClass}
              searchQuery={materiSearchQuery}
              onSearchChange={setMateriSearchQuery}
              showToast={showToast}
              onMaterialsUpdate={(classId, updatedMaterials) => {
                setSelectedClass((prev) => ({ ...prev, materials: updatedMaterials }));
                setClasses((prev) =>
                  prev.map((c) => (c.id === classId ? { ...c, materials: updatedMaterials } : c))
                );
              }}
            />
          )}

          {/* TAB 2: TUGAS KELAS */}
          {activeTab === 2 && (
            <AssignmentsTab
              assignments={selectedClass.assignments}
              totalStudents={selectedClass.totalStudents}
              onAddAssignment={() => setIsAddTugasOpen(true)}
              onGradeAssignment={(tugas) => {
                setActiveTab(3);
                showToast(`Membuka penilaian tugas: ${tugas.title}. Silakan input nilai pada tabel siswa.`, 'info');
              }}
              showToast={showToast}
            />
          )}

          {/* TAB 3: SISWA & NILAI */}
          {activeTab === 3 && (
            <Box>
              {/* Search Bar */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 2.5 }}>
                <TextField
                  placeholder="Cari siswa (Nama/NIS)..."
                  size="small"
                  value={siswaSearchQuery}
                  onChange={(e) => setSiswaSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: <IconSearch size="18px" style={{ marginRight: '8px', color: theme.palette.grey[400] }} />
                  }}
                  sx={{ width: { xs: '100%', sm: '280px' } }}
                />
              </Box>

              {/* Students Table */}
              <TableContainer component={Paper} sx={{ borderRadius: `${borderRadius}px`, border: `1px solid ${theme.palette.grey[200]}`, boxShadow: 'none', overflow: 'hidden' }}>
                <Table sx={{ minWidth: 650 }} aria-label="student list table">
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell align="center" sx={{ fontWeight: 700, color: 'grey.700' }}>No</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'grey.700' }}>NIS</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'grey.700' }}>Nama Lengkap</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: 'grey.700' }}>Rerata Kehadiran</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: 'grey.700' }}>Rerata Tugas</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: 'grey.700' }}>Nilai Ujian</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: 'grey.700' }}>Aksi</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((siswa, idx) => (
                        <TableRow key={siswa.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                          <TableCell align="center" sx={{ color: 'grey.600', fontWeight: 600 }}>{idx + 1}</TableCell>
                          <TableCell sx={{ color: 'grey.600', fontWeight: 600 }}>{siswa.nis}</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>{siswa.name}</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 700, color: 'success.dark' }}>
                            {siswa.attendanceRate}
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              label={siswa.avgGrade}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                bgcolor: siswa.avgGrade >= 85 ? 'primary.light' : siswa.avgGrade >= 75 ? 'orange.light' : '#ffebee',
                                color: siswa.avgGrade >= 85 ? 'primary.main' : siswa.avgGrade >= 75 ? 'orange.dark' : '#c62828'
                              }}
                            />
                          </TableCell>
                          <TableCell align="center" sx={{ fontWeight: 700 }}>
                            {siswa.gradeExam}
                          </TableCell>
                          <TableCell align="center">
                            <Button
                              variant="outlined"
                              size="small"
                              color="primary"
                              startIcon={<IconEye size="14px" />}
                              onClick={() => handleOpenStudentDetail(siswa)}
                            >
                              Lihat Rapor
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                          <Typography variant="body1" sx={{ color: 'grey.400' }}>
                            {siswaSearchQuery ? `Tidak ada siswa bernama "${siswaSearchQuery}"` : 'Belum ada data siswa terdaftar di kelas ini.'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                {/* KKM Legend footer */}
                <Box
                  sx={{
                    p: 2,
                    bgcolor: 'grey.50',
                    borderTop: `1px solid ${theme.palette.grey[200]}`,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 2,
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 600 }}>
                    Keterangan Standar Nilai (KKM):
                  </Typography>
                  <Stack direction="row" spacing={1.5} flexWrap="wrap" sx={{ gap: 1 }}>
                    <Chip size="small" label="≥ 85 : Sangat Baik" sx={{ bgcolor: 'primary.light', color: 'primary.main', fontWeight: 600, fontSize: '0.725rem' }} />
                    <Chip size="small" label="75 - 84 : Tuntas / Cukup" sx={{ bgcolor: 'orange.light', color: 'orange.dark', fontWeight: 600, fontSize: '0.725rem' }} />
                    <Chip size="small" label="< 75 : Perlu Remedial" sx={{ bgcolor: '#ffebee', color: '#c62828', fontWeight: 600, fontSize: '0.725rem' }} />
                  </Stack>
                </Box>
              </TableContainer>
            </Box>
          )}
        </Box>

        {/* Quick Metrics Section (Bottom Class Performance Recap) */}
        <Box sx={{ p: 3, pt: 0, borderTop: `1px solid ${theme.palette.grey[200]}`, mt: 2 }}>
          <Box sx={{ pt: 3 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.600', mb: 2 }}>
              Ringkasan & Metrik Performa Kelas
            </Typography>
            <Grid
              container
              sx={{
                border: `1px solid ${theme.palette.grey[200]}`,
                borderRadius: `${borderRadius}px`,
                overflow: 'hidden',
                bgcolor: 'background.paper',
                width: '100%',
                m: 0
              }}
            >
              {[
                { title: 'Jumlah Siswa', val: `${selectedClass.totalStudents} Siswa`, illustration: <StudentIllustration color={{ main: theme.palette.primary.main, light: theme.palette.primary.light }} orangeColor={theme.palette.orange?.main || '#ff6b35'} /> },
                { title: 'Tingkat Kehadiran', val: selectedClass.attendanceRate, illustration: <AttendanceIllustration color={{ main: theme.palette.primary.main, light: theme.palette.primary.light }} orangeColor={theme.palette.orange?.main || '#ff6b35'} /> },
                { title: 'Materi Selesai', val: `${selectedClass.materiProgress.current} / ${selectedClass.materiProgress.total} Bab`, illustration: <BookIllustration color={{ main: theme.palette.primary.main, light: theme.palette.primary.light }} orangeColor={theme.palette.orange?.main || '#ff6b35'} /> },
                { title: 'Tugas Aktif', val: `${selectedClass.assignmentsCount} Berjalan`, illustration: <TaskIllustration color={{ main: theme.palette.primary.main, light: theme.palette.primary.light }} orangeColor={theme.palette.orange?.main || '#ff6b35'} /> }
              ].map((metric, i) => (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={3}
                  key={i}
                  sx={{
                    borderRight: {
                      xs: 'none',
                      md: i < 3 ? `1px solid ${theme.palette.grey[200]}` : 'none'
                    },
                    borderBottom: {
                      xs: i < 3 ? `1px solid ${theme.palette.grey[200]}` : 'none',
                      sm: i < 2 ? `1px solid ${theme.palette.grey[200]}` : 'none',
                      md: 'none'
                    },
                    bgcolor: 'background.paper',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                    px: { xs: 3, sm: 4, md: 2.5, lg: 3.5 },
                    py: 2.5
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ width: '100%' }}>
                    {metric.illustration}
                    <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
                      <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500, display: 'block', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {metric.title}
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 700, color: 'grey.900', mt: 0.25, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {metric.val}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Box>
      </MainCard>
    </Box>
  )}

      {/* -----------------------------------------------------------------------
          DIALOG MODALS (INTERACTIVE WORKFLOWS)
         ----------------------------------------------------------------------- */}
      {/* B. DIALOG: TERBITKAN TUGAS BARU */}
      <Modal
        open={isAddTugasOpen}
        onClose={() => setIsAddTugasOpen(false)}
        title="Terbitkan Tugas Baru"
        subtitle="Buat penugasan latihan atau proyek untuk melatih pemahaman siswa."
        maxWidth="sm"
        sx={{ borderRadius: `${borderRadius}px` }}
      >
        <Box sx={{ pt: 1, pb: 1 }}>
          <Form spacing={2.5}>
            <FormField
              label="Judul Tugas"
              placeholder="Contoh: Tugas 3 - Analisis Sifat Zat dan Perubahannya"
              required
              fullWidth
              value={newTugas.title}
              onChange={(e) => setNewTugas({ ...newTugas, title: e.target.value })}
            />
            <FormRow spacing={2}>
              <FormField
                label="Batas Waktu Pengumpulan (Tenggat)"
                type="datetime-local"
                required
                value={newTugas.deadline}
                onChange={(e) => setNewTugas({ ...newTugas, deadline: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
              <FormField
                label="Bobot Nilai Maksimal"
                type="number"
                value={newTugas.points}
                onChange={(e) => setNewTugas({ ...newTugas, points: e.target.value })}
                endAdornment="Poin"
              />
            </FormRow>
            <FormField
              label="Instruksi & Petunjuk Pengerjaan"
              placeholder="Jelaskan rincian petunjuk pengerjaan dan kriteria penilaian tugas kepada siswa..."
              multiline
              rows={4}
              fullWidth
              value={newTugas.instructions}
              onChange={(e) => setNewTugas({ ...newTugas, instructions: e.target.value })}
            />
            <FormActions
              onCancel={() => setIsAddTugasOpen(false)}
              onSubmit={handleSaveTugas}
              submitLabel="Terbitkan Tugas"
            />
          </Form>
        </Box>
      </Modal>

      {/* C. DIALOG: DETAIL PROGRESS DAN RAPOR SISWA */}
      <Dialog
        open={isStudentDetailOpen}
        onClose={() => setIsStudentDetailOpen(false)}
        PaperProps={{
          sx: { borderRadius: `${borderRadius}px`, p: 1, minWidth: { xs: '90%', sm: '550px' } }
        }}
      >
        {selectedStudent && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main', width: 48, height: 48, fontWeight: 700 }}>
                  {selectedStudent.name.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 800 }}>Rapor Akademik Siswa</Typography>
                  <Typography variant="body2" sx={{ color: 'grey.500' }}>{selectedStudent.name} (NIS: {selectedStudent.nis})</Typography>
                </Box>
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Typography variant="h4" sx={{ fontWeight: 700, mt: 2, mb: 1.5, color: 'grey.900' }}>Ringkasan Performa Nilai</Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                {[
                  { label: 'Kehadiran', val: selectedStudent.attendanceRate, color: 'success' },
                  { label: 'Rerata Tugas', val: `${selectedStudent.avgGrade}/100`, color: selectedStudent.avgGrade >= 75 ? 'primary' : 'warning' },
                  { label: 'Nilai Ujian', val: `${selectedStudent.gradeExam}/100`, color: selectedStudent.gradeExam >= 75 ? 'success' : 'warning' }
                ].map((s, i) => (
                  <Grid item xs={4} key={i}>
                    <Box sx={{ p: 2, bgcolor: `${s.color}.light`, borderRadius: '12px', border: `1px solid ${theme.palette.grey[100]}`, textAlign: 'center' }}>
                      <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 600, display: 'block', mb: 0.5 }}>{s.label}</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800, color: `${s.color}.dark` }}>{s.val}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1.5, color: 'grey.900' }}>Riwayat Pengumpulan Tugas Terbaru</Typography>
              <Stack spacing={1.5}>
                <Card sx={{ p: 1.75, border: `1px solid ${theme.palette.grey[200]}`, boxShadow: 'none', borderRadius: '12px' }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900' }}>Tugas 1: Laporan Praktikum Pengukuran Suhu</Typography>
                      <Typography variant="caption" sx={{ color: 'grey.400' }}>Diserahkan tepat waktu</Typography>
                    </Box>
                    <Chip label="Nilai: 90" color="success" size="small" sx={{ fontWeight: 700 }} />
                  </Stack>
                </Card>
                <Card sx={{ p: 1.75, border: `1px solid ${theme.palette.grey[200]}`, boxShadow: 'none', borderRadius: '12px' }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900' }}>Tugas 2: Kunci Determinasi Makhluk Hidup</Typography>
                      <Typography variant="caption" sx={{ color: 'grey.400' }}>Diserahkan • Menunggu dinilai</Typography>
                    </Box>
                    <Chip label="Perlu Dinilai" sx={{ bgcolor: 'orange.light', color: 'orange.dark', fontWeight: 700 }} size="small" />
                  </Stack>
                </Card>
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setIsStudentDetailOpen(false)} variant="contained" color="primary">
                Tutup Rapor
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* C2. DIALOG: RANGKUMAN ABSENSI PERTEMUAN */}
      <Dialog
        open={isRangkumanOpen}
        onClose={() => setIsRangkumanOpen(false)}
        PaperProps={{
          sx: { borderRadius: `${borderRadius}px`, p: 1, minWidth: { xs: '90%', sm: '400px' } }
        }}
      >
        {activeSessionSummary && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Typography variant="h3" sx={{ fontWeight: 800 }}>Rangkuman Presensi Pertemuan {activeSessionSummary.number}</Typography>
              <Typography variant="body2" sx={{ color: 'grey.500', mt: 0.5 }}>{activeSessionSummary.title}</Typography>
            </DialogTitle>
            <DialogContent>
              <Stack spacing={2} sx={{ pt: 2 }}>
                {[
                  { label: 'Hadir', count: activeSessionSummary.summary.Hadir, color: 'success.main', bg: 'success.light' },
                  { label: 'Izin', count: activeSessionSummary.summary.Izin, color: 'primary.main', bg: 'primary.light' },
                  { label: 'Sakit', count: activeSessionSummary.summary.Sakit, color: 'warning.main', bg: 'warning.light' },
                  { label: 'Alpa (Tanpa Keterangan)', count: activeSessionSummary.summary.Alpa, color: 'error.main', bg: 'error.light' }
                ].map((s, idx) => {
                  const total = activeSessionSummary.summary.Hadir + activeSessionSummary.summary.Izin + activeSessionSummary.summary.Sakit + activeSessionSummary.summary.Alpa;
                  const percent = total > 0 ? Math.round((s.count / total) * 100) : 0;
                  return (
                    <Box key={idx}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: s.color }} />
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.700' }}>{s.label}</Typography>
                        </Stack>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: 'grey.900' }}>{s.count} Siswa ({percent}%)</Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={percent}
                        sx={{
                          height: '6px',
                          borderRadius: '3px',
                          bgcolor: 'grey.100',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: s.color
                          }
                        }}
                      />
                    </Box>
                  );
                })}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setIsRangkumanOpen(false)} variant="contained" color="primary">
                Tutup
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* D. TOAST / SNACKBAR NOTIFICATION */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast({ ...toast, open: false })}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%', borderRadius: '8px' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>

      {/* E. FLOATING TEACHER TO-DO / NOTIFICATION ACTION */}
      <TeacherTodoFloating todos={currentTodos} onActionClick={handleTodoAction} />
    </Box>
  );
}
