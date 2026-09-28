import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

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
import MenuItem from '@mui/material/MenuItem';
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
import EmptyState from 'ui-component/cards/EmptyState';
import { getMyCoursesApi, getCourseWithStudentsApi, getCourseSessionsApi } from 'api/courses';
import { getCourseAttendanceSummaryApi } from 'api/attendance';
import {
  getMaterialsByCourseApi,
  createMaterialApi,
  updateMaterialApi,
  deleteMaterialApi,
  linkMaterialToSessionApi,
  uploadMaterialPdfApi,
  createMaterialDetailApi
} from 'api/materials';
import { getAssignmentsByCourseApi, createAssignmentApi, getAssignmentSubmissionsApi } from 'api/assignments';
import { formatCourseScheduleTime, isCourseScheduledToday, isDateToday } from 'utils/courseScheduleUtils';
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

// Custom session formatter helper for consistent session timelines
function formatSessionsList(rawSessions = []) {
  if (!Array.isArray(rawSessions)) return [];
  return rawSessions.map((s, idx) => {
    const sNum = s.sessionNumber ?? s.session_number ?? s.number ?? (idx + 1);
    return {
      id: s.id,
      number: sNum,
      sessionNumber: sNum,
      title: s.title || s.topic || `Pertemuan ${sNum}`,
      topic: s.topic || '',
      description: s.description || '',
      learningObjectives: s.learningObjectives || '',
      rawDate: s.date,
      date: s.date
        ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date(s.date))
        : `Sesi ${sNum}`,
      startTime: s.startTime || '',
      endTime: s.endTime || '',
      room: s.room || '',
      status:
        s.status?.toLowerCase() === 'completed'
          ? 'completed'
          : s.status?.toLowerCase() === 'in_progress'
            ? 'active'
            : 'pending',
      rawStatus: s.status || 'PLANNED',
      isToday: isDateToday(s.date),
      summary: s.attendanceSummary || null,
      journalNotes: s.journalNotes || '',
      materials: s.materials || s.sessionMaterials || []
    };
  });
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
  const [searchParams, setSearchParams] = useSearchParams();
  const classParam = searchParams.get('class');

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
            subject: c.subject?.name || 'Mata Pelajaran',
            subject_id: c.subject_id || c.subject?.id,
            time: formatCourseScheduleTime(c.schedules, c.schedule),
            hasScheduleToday: isCourseScheduledToday(c.schedules, c.schedule),
            totalStudents: c.class?.current_students || 0,
            attendanceRate: '0%',
            materiProgress: { current: 0, total: c.total_planned_sessions || 14 },
            assignmentsCount: 0,
            students: [],
            sessions: [],
            materials: [],
            assignments: []
          }));
          setClassesList(transformed);

          // Background enrichment with real metrics from backend API
          Promise.allSettled(
            transformed.map(async (c) => {
              const [attRes, asgRes, sesRes] = await Promise.allSettled([
                getCourseAttendanceSummaryApi(c.id),
                getAssignmentsByCourseApi(c.id),
                getCourseSessionsApi(c.id)
              ]);

              let attRate = '0%';
              let completedSessions = 0;
              let totalSessions = c.materiProgress.total || 14;
              let assignmentsCount = 0;

              if (attRes.status === 'fulfilled' && attRes.value?.students?.length > 0) {
                const sum = attRes.value.students.reduce((acc, curr) => acc + (Number(curr.attendancePercentage) || 0), 0);
                attRate = `${Math.round(sum / attRes.value.students.length)}%`;
                if (attRes.value.completedSessionsCount !== undefined) {
                  completedSessions = attRes.value.completedSessionsCount;
                }
                if (attRes.value.totalPlannedSessions) {
                  totalSessions = attRes.value.totalPlannedSessions;
                }
              }

              if (asgRes.status === 'fulfilled' && Array.isArray(asgRes.value)) {
                assignmentsCount = asgRes.value.length;
              }

              if (sesRes.status === 'fulfilled' && Array.isArray(sesRes.value) && completedSessions === 0) {
                completedSessions = sesRes.value.filter((s) => s.status?.toLowerCase() === 'completed').length;
                if (sesRes.value.length > 0) totalSessions = sesRes.value.length;
              }

              return {
                id: c.id,
                attendanceRate: attRate,
                materiProgress: { current: completedSessions, total: totalSessions },
                assignmentsCount
              };
            })
          ).then((results) => {
            if (!isMounted) return;
            const updates = {};
            results.forEach((r) => {
              if (r.status === 'fulfilled' && r.value?.id) {
                updates[r.value.id] = r.value;
              }
            });
            setClassesList((prev) =>
              prev.map((c) => (updates[c.id] ? { ...c, ...updates[c.id] } : c))
            );
          });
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
  const [newTugas, setNewTugas] = useState({ title: '', deadline: '', points: '100', instructions: '', sessionId: '' });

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
      const assignmentsNeedingGrading = (selectedClass.assignments || []).filter(
        (a) => (a.submittedCount || 0) > (a.gradedCount || 0)
      );
      assignmentsNeedingGrading.forEach((assignment) => {
        const unGraded = (assignment.submittedCount || 0) - (assignment.gradedCount || 0);
        todos.push({
          id: `grade-${assignment.id}`,
          classId: selectedClass.id,
          type: 'grade',
          title: 'Penilaian Tugas Siswa',
          desc: `${unGraded} tugas siswa pada "${assignment.title}" belum dinilai.`,
          actionLabel: 'Mulai Menilai',
          isExternal: true,
          path: `/teacher/assignments/${assignment.id}`
        });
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
      const assignmentsNeedingGrading = (cls.assignments || []).filter(
        (a) => (a.submittedCount || 0) > (a.gradedCount || 0)
      );
      assignmentsNeedingGrading.forEach((assignment) => {
        const unGraded = (assignment.submittedCount || 0) - (assignment.gradedCount || 0);
        todos.push({
          id: `grade-${cls.id}-${assignment.id}`,
          classId: cls.id,
          type: 'grade',
          title: `Nilai Tugas: ${cls.name}`,
          desc: `${unGraded} tugas siswa pada "${assignment.title}" belum dinilai.`,
          actionLabel: 'Buka & Nilai',
          isExternal: true,
          path: `/teacher/assignments/${assignment.id}`
        });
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
    setSearchParams({ class: cls.id });
    setActiveTab(0);
    setMateriSearchQuery('');
    setSiswaSearchQuery('');

    try {
      const [sessionsRes, studentsRes, attendanceSummaryRes, materialsRes, assignmentsRes] = await Promise.allSettled([
        getCourseSessionsApi(cls.id),
        getCourseWithStudentsApi(cls.id),
        getCourseAttendanceSummaryApi(cls.id),
        getMaterialsByCourseApi(cls.id),
        getAssignmentsByCourseApi(cls.id)
      ]);

      // 1. Process Course Sessions Timeline
      let formattedSessions = [];
      if (sessionsRes.status === 'fulfilled' && Array.isArray(sessionsRes.value)) {
        formattedSessions = formatSessionsList(sessionsRes.value);
      }

      // 2. Process Attendance Map
      const attMap = {};
      let overallAttRate = '0%';
      if (attendanceSummaryRes.status === 'fulfilled' && attendanceSummaryRes.value?.students?.length > 0) {
        attendanceSummaryRes.value.students.forEach((s) => {
          attMap[s.studentId] = s;
        });
        const sumAtt = attendanceSummaryRes.value.students.reduce((acc, curr) => acc + (Number(curr.attendancePercentage) || 0), 0);
        const avg = Math.round(sumAtt / attendanceSummaryRes.value.students.length);
        overallAttRate = `${avg}%`;
      }

      // 3. Process Enrolled Students & Real Assignment Grades
      let rawStudents = [];
      if (studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value?.enrolled_students)) {
        rawStudents = studentsRes.value.enrolled_students;
      } else if (attendanceSummaryRes.status === 'fulfilled' && Array.isArray(attendanceSummaryRes.value?.students)) {
        rawStudents = attendanceSummaryRes.value.students;
      }

      // 4. Process Course Assignments & Student Submissions
      let mappedAssignments = [];
      const studentAssignmentScores = {};
      const studentSubmissionsMap = {};

      if (assignmentsRes.status === 'fulfilled' && Array.isArray(assignmentsRes.value)) {
        mappedAssignments = assignmentsRes.value.map((a) => {
          const totalSub = a.totalSubmissions || (a.submissions ? a.submissions.length : (rawStudents.length || 0));
          const subCount =
            a.submittedCount !== undefined
              ? a.submittedCount
              : (a.submissions ? a.submissions.filter((s) => s.status !== 'not_submitted').length : (a.submissionCount || 0));
          const grCount =
            a.gradedCount !== undefined
              ? a.gradedCount
              : (a.submissions ? a.submissions.filter((s) => s.status === 'graded' || s.score !== null).length : 0);
          const isGradedAll = (subCount > 0 && grCount >= subCount) || a.status === 'Graded';

          return {
            id: a.id,
            title: a.title,
            deadline: a.dueDate
              ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(a.dueDate))
              : (a.deadline || '-'),
            submittedCount: subCount,
            gradedCount: grCount,
            totalCount: totalSub,
            status: isGradedAll ? 'Graded' : (subCount > 0 ? 'Need Grading' : (a.status || 'Active')),
            maxScore: a.maxScore || 100,
            instructions: a.instructions || a.description || ''
          };
        });

        // Parallel fetch individual student submissions for each assignment to enrich student grades & histories
        try {
          const subResults = await Promise.allSettled(
            assignmentsRes.value.map((a) => getAssignmentSubmissionsApi(a.id))
          );
          subResults.forEach((res, asgIdx) => {
            if (res.status === 'fulfilled' && Array.isArray(res.value)) {
              const asgTitle = assignmentsRes.value[asgIdx]?.title || 'Tugas';
              res.value.forEach((sub) => {
                const sId = sub.studentId || sub.student?.id;
                if (sId && sub.status !== 'not_submitted') {
                  if (!studentSubmissionsMap[sId]) {
                    studentSubmissionsMap[sId] = [];
                  }
                  studentSubmissionsMap[sId].push({
                    title: asgTitle,
                    statusText: sub.status === 'graded' ? 'Dinilai' : 'Diserahkan',
                    grade: sub.grade !== null && sub.grade !== undefined
                      ? Number(sub.grade)
                      : (sub.score !== null && sub.score !== undefined ? Number(sub.score) : undefined)
                  });

                  const finalScore = sub.grade !== null && sub.grade !== undefined
                    ? Number(sub.grade)
                    : (sub.score !== null && sub.score !== undefined ? Number(sub.score) : null);

                  if (finalScore !== null) {
                    if (!studentAssignmentScores[sId]) {
                      studentAssignmentScores[sId] = [];
                    }
                    studentAssignmentScores[sId].push(finalScore);
                  }
                }
              });
            }
          });
        } catch (subErr) {
          console.warn('Failed to load assignment submissions for students:', subErr);
        }
      }

      const mappedStudents = rawStudents.map((s, idx) => {
        const studentId = s.id || s.studentId;
        const att = attMap[studentId];
        const scores = studentAssignmentScores[studentId] || [];
        const avgGrade = scores.length > 0
          ? Math.round(scores.reduce((sum, val) => sum + val, 0) / scores.length)
          : '-';

        return {
          id: studentId,
          nis: s.studentNumber || s.idNumber || '-',
          name: s.fullName || s.studentName || `Siswa ${idx + 1}`,
          attendanceRate: att?.attendancePercentage !== undefined ? `${att.attendancePercentage}%` : '0%',
          avgGrade: avgGrade,
          gradeExam: '-',
          submissions: studentSubmissionsMap[studentId] || [],
          status: 'Aktif'
        };
      });

      // 5. Process Course Materials
      let mappedMaterials = [];
      if (materialsRes.status === 'fulfilled' && Array.isArray(materialsRes.value)) {
        mappedMaterials = materialsRes.value.map((m) => {
          const detail = m.materialDetails?.[0];
          const rawType = detail?.content_type || m.type || 'pdf';
          const isYt = rawType === 'youtube' || Boolean(detail?.youtube_url);
          const isLink = rawType === 'external_link';
          const displayType = isYt ? 'YOUTUBE' : isLink ? 'EXTERNAL_LINK' : 'PDF';

          let sizeDisplay = '-';
          if (detail?.file_size) {
            sizeDisplay = `${(detail.file_size / (1024 * 1024)).toFixed(1)} MB`;
          } else if (isYt) {
            sizeDisplay = 'Video YouTube';
          } else if (isLink) {
            sizeDisplay = 'Tautan Web';
          } else if (detail?.file_path) {
            sizeDisplay = 'Dokumen';
          }

          const fileUrl = detail?.file_url || (detail?.id ? `/api/material-details/${detail.id}/download` : '') || detail?.file_path || detail?.external_url || detail?.youtube_url || '';

          return {
            id: m.id,
            detailId: detail?.id,
            title: m.title,
            description: m.description || detail?.description || '',
            type: displayType,
            rawType: rawType,
            size: sizeDisplay,
            fileUrl: fileUrl,
            externalUrl: detail?.external_url || '',
            youtubeUrl: detail?.youtube_url || '',
            sessionId: m.sessionId || m.session_id || (m.sessionMaterials?.[0]?.session_id),
            sessionNumber: m.sessionNumber || m.session?.sessionNumber || (m.sessionMaterials?.[0]?.session?.sessionNumber) || null,
            downloads: m.downloads_count || 0,
            views: m.views_count || 0,
            materialDetails: m.materialDetails || []
          };
        });
      }

      const completedCount =
        attendanceSummaryRes.status === 'fulfilled' && attendanceSummaryRes.value?.completedSessionsCount !== undefined
          ? attendanceSummaryRes.value.completedSessionsCount
          : formattedSessions.filter((fs) => fs.status === 'completed').length;

      const totalPlanned =
        attendanceSummaryRes.status === 'fulfilled' && attendanceSummaryRes.value?.totalPlannedSessions
          ? attendanceSummaryRes.value.totalPlannedSessions
          : (formattedSessions.length > 0 ? formattedSessions.length : (cls.materiProgress?.total || 14));

      const latestCourseData = studentsRes.status === 'fulfilled' ? studentsRes.value : null;
      const latestTime = latestCourseData
        ? formatCourseScheduleTime(latestCourseData.schedules, latestCourseData.schedule)
        : cls.time;
      const latestHasScheduleToday = latestCourseData
        ? isCourseScheduledToday(latestCourseData.schedules, latestCourseData.schedule)
        : cls.hasScheduleToday;

      // Update Selected Class with Guaranteed Synchronized Data
      setSelectedClass((prev) => {
        if (!prev || prev.id !== cls.id) return prev;
        return {
          ...prev,
          time: latestTime,
          hasScheduleToday: latestHasScheduleToday,
          sessions: formattedSessions,
          students: mappedStudents,
          totalStudents: mappedStudents.length,
          materials: mappedMaterials,
          assignments: mappedAssignments,
          attendanceRate: overallAttRate,
          materiProgress: {
            current: completedCount,
            total: totalPlanned
          },
          assignmentsCount: mappedAssignments.length
        };
      });

      // Update Classes List State
      setClassesList((prev) =>
        prev.map((c) =>
          c.id === cls.id
            ? {
                ...c,
                time: latestTime,
                hasScheduleToday: latestHasScheduleToday,
                sessions: formattedSessions,
                students: mappedStudents,
                totalStudents: mappedStudents.length,
                materials: mappedMaterials,
                assignments: mappedAssignments,
                attendanceRate: overallAttRate,
                materiProgress: {
                  current: completedCount,
                  total: totalPlanned
                },
                assignmentsCount: mappedAssignments.length
              }
            : c
        )
      );
    } catch (err) {
      console.warn('Failed to dynamically load course details:', err);
    }
  };

  const handleBack = () => {
    setSelectedClass(null);
    setSearchParams({});
  };

  // Auto-sync class selection from URL query parameter ?class=<UUID>
  useEffect(() => {
    if (classParam && classesList.length > 0) {
      if (!selectedClass || selectedClass.id !== classParam) {
        const matched = classesList.find((c) => c.id === classParam);
        if (matched) {
          handleSelectClass(matched);
        }
      }
    }
  }, [classParam, classesList]);

  // Add Assignment Logic (Integrated with Backend)
  const handleSaveTugas = async () => {
    if (!newTugas.title.trim()) {
      showToast('Judul tugas tidak boleh kosong!', 'error');
      return;
    }

    try {
      const payload = {
        title: newTugas.title,
        dueDate: newTugas.deadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        maxScore: Number(newTugas.points) || 100,
        instructions: newTugas.instructions || '',
        courseId: selectedClass.id,
        ...(newTugas.sessionId ? { sessionId: newTugas.sessionId } : {})
      };

      await createAssignmentApi(payload);

      // Refresh assignments
      const refreshed = await getAssignmentsByCourseApi(selectedClass.id);
      const mapped = Array.isArray(refreshed)
        ? refreshed.map((a) => {
            const totalSub = a.totalSubmissions || (a.submissions ? a.submissions.length : (selectedClass.totalStudents || 0));
            const subCount =
              a.submittedCount !== undefined
                ? a.submittedCount
                : (a.submissions ? a.submissions.filter((s) => s.status !== 'not_submitted').length : (a.submissionCount || 0));
            const grCount =
              a.gradedCount !== undefined
                ? a.gradedCount
                : (a.submissions ? a.submissions.filter((s) => s.status === 'graded' || s.score !== null).length : 0);
            const isGradedAll = (subCount > 0 && grCount >= subCount) || a.status === 'Graded';

            return {
              id: a.id,
              title: a.title,
              deadline: a.dueDate
                ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(a.dueDate))
                : '-',
              submittedCount: subCount,
              gradedCount: grCount,
              totalCount: totalSub,
              status: isGradedAll ? 'Graded' : (subCount > 0 ? 'Need Grading' : (a.status || 'Active')),
              maxScore: a.maxScore || 100,
              instructions: a.instructions || ''
            };
          })
        : [];

      const updatedClass = {
        ...selectedClass,
        assignments: mapped,
        assignmentsCount: mapped.length
      };

      setSelectedClass(updatedClass);
      setClassesList((prev) => prev.map((c) => (c.id === selectedClass.id ? updatedClass : c)));
      setIsAddTugasOpen(false);
      setNewTugas({ title: '', deadline: '', points: '100', instructions: '' });
      showToast('Tugas baru berhasil diterbitkan!', 'success');
    } catch (err) {
      console.error('Failed to create assignment:', err);
      showToast('Gagal menerbitkan tugas: ' + (err.message || 'Terjadi kesalahan'), 'error');
    }
  };

  // Save Material Logic (Integrated with Backend)
  const handleSaveMaterialForClass = async (savedData, targetSessionId, isEdit) => {
    try {
      if (isEdit) {
        await updateMaterialApi(savedData.id, {
          title: savedData.title,
          description: savedData.description
        });
        if (targetSessionId) {
          await linkMaterialToSessionApi(targetSessionId, savedData.id, selectedClass.id);
        }
      } else {
        const subjectId = selectedClass.subject_id || selectedClass.subject?.id;
        if (!subjectId) {
          throw new Error('Mata pelajaran kelas tidak valid.');
        }

        const created = await createMaterialApi({
          title: savedData.title,
          description: savedData.description,
          subject_id: subjectId,
          course_id: selectedClass.id,
          status: 'INCOMPLETE'
        });

        if (created?.id) {
          if (savedData.rawFile) {
            const formData = new FormData();
            formData.append('file', savedData.rawFile);
            formData.append('material_id', created.id);
            formData.append('title', savedData.title);
            formData.append('description', savedData.description || '');
            formData.append('order_index', '0');
            await uploadMaterialPdfApi(formData);
          } else if (savedData.externalUrl || savedData.youtubeUrl) {
            const targetUrl = savedData.youtubeUrl || savedData.externalUrl;
            const isYoutube = savedData.type === 'youtube' || targetUrl?.includes('youtube.com') || targetUrl?.includes('youtu.be');
            await createMaterialDetailApi({
              material_id: created.id,
              content_type: isYoutube ? 'youtube' : 'external_link',
              title: savedData.title,
              description: savedData.description || '',
              external_url: targetUrl,
              youtube_url: isYoutube ? targetUrl : undefined,
              order_index: 0
            });
          }

          if (targetSessionId) {
            await linkMaterialToSessionApi(targetSessionId, created.id, selectedClass.id);
          }
        }
      }

      // Refresh materials for class
      const refreshed = await getMaterialsByCourseApi(selectedClass.id);
      const mapped = Array.isArray(refreshed)
        ? refreshed.map((m) => {
            const detail = m.materialDetails?.[0];
            const rawType = detail?.content_type || m.type || 'pdf';
            const isYt = rawType === 'youtube' || Boolean(detail?.youtube_url);
            const isLink = rawType === 'external_link';
            const displayType = isYt ? 'YOUTUBE' : isLink ? 'EXTERNAL_LINK' : 'PDF';

            let sizeDisplay = '-';
            if (detail?.file_size) {
              sizeDisplay = `${(detail.file_size / (1024 * 1024)).toFixed(1)} MB`;
            } else if (isYt) {
              sizeDisplay = 'Video YouTube';
            } else if (isLink) {
              sizeDisplay = 'Tautan Web';
            } else if (detail?.file_path) {
              sizeDisplay = 'Dokumen';
            }

            const fileUrl = detail?.file_url || (detail?.id ? `/api/material-details/${detail.id}/download` : '') || detail?.file_path || detail?.external_url || detail?.youtube_url || '';

            return {
              id: m.id,
              detailId: detail?.id,
              title: m.title,
              description: m.description || detail?.description || '',
              type: displayType,
              rawType: rawType,
              size: sizeDisplay,
              fileUrl: fileUrl,
              externalUrl: detail?.external_url || '',
              youtubeUrl: detail?.youtube_url || '',
              sessionId: m.sessionId || m.session_id || (m.sessionMaterials?.[0]?.session_id) || targetSessionId,
              sessionNumber: m.sessionNumber || m.session?.sessionNumber || (m.sessionMaterials?.[0]?.session?.sessionNumber) || null,
              downloads: m.downloads_count || 0,
              views: m.views_count || 0,
              materialDetails: m.materialDetails || []
            };
          })
        : [];

      setSelectedClass((prev) => ({ ...prev, materials: mapped }));
      setClassesList((prev) => prev.map((c) => (c.id === selectedClass.id ? { ...c, materials: mapped } : c)));
      showToast(isEdit ? 'Materi berhasil diperbarui!' : 'Materi berhasil diunggah!', 'success');
    } catch (err) {
      console.error('Failed to save material for class:', err);
      showToast('Gagal menyimpan materi: ' + (err.message || 'Terjadi kesalahan'), 'error');
    }
  };

  // Delete Material Logic (Integrated with Backend)
  const handleDeleteMaterialForClass = async (material) => {
    try {
      await deleteMaterialApi(material.id);
      const updated = (selectedClass.materials || []).filter((m) => m.id !== material.id);
      setSelectedClass((prev) => ({ ...prev, materials: updated }));
      setClassesList((prev) => prev.map((c) => (c.id === selectedClass.id ? { ...c, materials: updated } : c)));
      showToast(`Materi "${material.title}" berhasil dihapus.`, 'info');
    } catch (err) {
      console.error('Failed to delete material:', err);
      showToast('Gagal menghapus materi: ' + (err.message || 'Terjadi kesalahan'), 'error');
    }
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
              selectedClass={selectedClass}
              onShowSummary={(session) => {
                setActiveSessionSummary(session);
                setIsRangkumanOpen(true);
              }}
              onSessionsUpdated={async (classId, newRawOrFormatted) => {
                let finalFormatted = [];
                if (Array.isArray(newRawOrFormatted) && newRawOrFormatted.length > 0) {
                  if (newRawOrFormatted[0].rawDate || (typeof newRawOrFormatted[0].date === 'string' && newRawOrFormatted[0].date.includes(','))) {
                    finalFormatted = newRawOrFormatted;
                  } else {
                    finalFormatted = formatSessionsList(newRawOrFormatted);
                  }
                } else {
                  try {
                    const res = await getCourseSessionsApi(classId);
                    finalFormatted = formatSessionsList(Array.isArray(res) ? res : res?.data || []);
                  } catch (err) {
                    console.error('Failed to refetch sessions:', err);
                  }
                }

                setSelectedClass((prev) => {
                  if (!prev || prev.id !== classId) return prev;
                  return {
                    ...prev,
                    sessions: finalFormatted,
                    materiProgress: {
                      ...prev.materiProgress,
                      total: finalFormatted.length,
                      current: finalFormatted.filter((s) => s.status === 'completed').length
                    }
                  };
                });

                setClassesList((prev) =>
                  prev.map((c) =>
                    c.id === classId
                      ? {
                          ...c,
                          sessions: finalFormatted,
                          materiProgress: {
                            ...c.materiProgress,
                            total: finalFormatted.length,
                            current: finalFormatted.filter((s) => s.status === 'completed').length
                          }
                        }
                      : c
                  )
                );
              }}
              showToast={showToast}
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
              onSaveMaterial={handleSaveMaterialForClass}
              onDeleteMaterial={handleDeleteMaterialForClass}
              onMaterialsUpdate={(classId, updatedMaterials) => {
                setSelectedClass((prev) => ({ ...prev, materials: updatedMaterials }));
                setClassesList((prev) =>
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
                navigate(`/teacher/assignments/${tugas.id}`);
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
                                bgcolor: typeof siswa.avgGrade === 'number' && siswa.avgGrade >= 85 ? 'primary.light' : typeof siswa.avgGrade === 'number' && siswa.avgGrade >= 75 ? 'orange.light' : 'grey.100',
                                color: typeof siswa.avgGrade === 'number' && siswa.avgGrade >= 85 ? 'primary.main' : typeof siswa.avgGrade === 'number' && siswa.avgGrade >= 75 ? 'orange.dark' : 'grey.600'
                              }}
                            />
                          </TableCell>
                          <TableCell align="center" sx={{ fontWeight: 700, color: 'grey.600' }}>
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
                        <TableCell colSpan={7} sx={{ py: 6, border: 'none' }}>
                          <EmptyState
                            type="students"
                            title={siswaSearchQuery ? 'Siswa Tidak Ditemukan' : 'Belum Ada Siswa Terdaftar'}
                            description={
                              siswaSearchQuery
                                ? `Tidak ditemukan siswa yang sesuai dengan pencarian "${siswaSearchQuery}".`
                                : 'Belum ada siswa yang terdaftar atau aktif pada kelas ini.'
                            }
                          />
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
                { title: 'Jumlah Siswa', val: `${selectedClass.totalStudents || 0} Siswa`, illustration: <StudentIllustration color={{ main: theme.palette.primary.main, light: theme.palette.primary.light }} orangeColor={theme.palette.orange?.main || '#ff6b35'} /> },
                { title: 'Tingkat Kehadiran', val: selectedClass.attendanceRate || '0%', illustration: <AttendanceIllustration color={{ main: theme.palette.primary.main, light: theme.palette.primary.light }} orangeColor={theme.palette.orange?.main || '#ff6b35'} /> },
                { title: 'Materi Selesai', val: `${selectedClass.materiProgress?.current || 0} / ${selectedClass.materiProgress?.total || 0} Sesi`, illustration: <BookIllustration color={{ main: theme.palette.primary.main, light: theme.palette.primary.light }} orangeColor={theme.palette.orange?.main || '#ff6b35'} /> },
                { title: 'Tugas Aktif', val: `${selectedClass.assignmentsCount || 0} Berjalan`, illustration: <TaskIllustration color={{ main: theme.palette.primary.main, light: theme.palette.primary.light }} orangeColor={theme.palette.orange?.main || '#ff6b35'} /> }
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
              label="Tautkan ke Sesi Pertemuan (Opsional)"
              select
              fullWidth
              value={newTugas.sessionId || ''}
              onChange={(e) => setNewTugas({ ...newTugas, sessionId: e.target.value })}
            >
              <MenuItem value="">Umum / Penugasan Mandiri (Tanpa Sesi)</MenuItem>
              {(selectedClass?.sessions || []).map((ses) => (
                <MenuItem key={ses.id} value={ses.id}>
                  Pertemuan {ses.sessionNumber || ses.number}: {ses.title}
                </MenuItem>
              ))}
            </FormField>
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
                  { label: 'Rerata Tugas', val: typeof selectedStudent.avgGrade === 'number' ? `${selectedStudent.avgGrade}/100` : '-', color: typeof selectedStudent.avgGrade === 'number' && selectedStudent.avgGrade >= 75 ? 'primary' : 'warning' },
                  { label: 'Nilai Ujian', val: typeof selectedStudent.gradeExam === 'number' ? `${selectedStudent.gradeExam}/100` : '-', color: typeof selectedStudent.gradeExam === 'number' && selectedStudent.gradeExam >= 75 ? 'success' : 'warning' }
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
              {selectedStudent.submissions && selectedStudent.submissions.length > 0 ? (
                <Stack spacing={1.5}>
                  {selectedStudent.submissions.map((sub, idx) => (
                    <Card key={idx} sx={{ p: 1.75, border: `1px solid ${theme.palette.grey[200]}`, boxShadow: 'none', borderRadius: '12px' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900' }}>{sub.title}</Typography>
                          <Typography variant="caption" sx={{ color: 'grey.500' }}>{sub.statusText || 'Diserahkan'}</Typography>
                        </Box>
                        <Chip
                          label={sub.grade !== undefined ? `Nilai: ${sub.grade}` : 'Perlu Dinilai'}
                          color={sub.grade !== undefined ? 'success' : 'warning'}
                          size="small"
                          sx={{ fontWeight: 700 }}
                        />
                      </Stack>
                    </Card>
                  ))}
                </Stack>
              ) : (
                <Box sx={{ py: 2 }}>
                  <EmptyState
                    type="assignments"
                    title="Belum Ada Riwayat Tugas"
                    description="Siswa ini belum mengumpulkan penugasan atau belum ada tugas yang dinilai pada kelas ini."
                  />
                </Box>
              )}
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
              {activeSessionSummary.summary ? (
                <Stack spacing={2} sx={{ pt: 2 }}>
                  {[
                    { label: 'Hadir', count: activeSessionSummary.summary.Hadir || 0, color: 'success.main', bg: 'success.light' },
                    { label: 'Izin', count: activeSessionSummary.summary.Izin || 0, color: 'primary.main', bg: 'primary.light' },
                    { label: 'Sakit', count: activeSessionSummary.summary.Sakit || 0, color: 'warning.main', bg: 'warning.light' },
                    { label: 'Alpa (Tanpa Keterangan)', count: activeSessionSummary.summary.Alpa || 0, color: 'error.main', bg: 'error.light' }
                  ].map((s, idx) => {
                    const total = (activeSessionSummary.summary.Hadir || 0) + (activeSessionSummary.summary.Izin || 0) + (activeSessionSummary.summary.Sakit || 0) + (activeSessionSummary.summary.Alpa || 0);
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
              ) : (
                <Box sx={{ py: 2 }}>
                  <EmptyState
                    type="sessions"
                    title="Belum Ada Rekap Presensi"
                    description="Belum ada data absensi yang dicatat untuk pertemuan ini."
                  />
                </Box>
              )}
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
