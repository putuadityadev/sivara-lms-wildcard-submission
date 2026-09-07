// ==============================|| SIVARA LMS — STUDENT ASSIGNMENTS VIEW (MOBILE FIRST) ||============================== //

import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// assets
import {
  IconSearch,
  IconClock,
  IconCheck,
  IconAward,
  IconClipboardCheck
} from '@tabler/icons-react';

import { TaskIllustration } from 'ui-component/illustrations/MetricIllustrations';

// student mobile components
import AssignmentCard from '../components/AssignmentCard';
import AssignmentDetailModal from '../components/AssignmentDetailModal';

// mock data
import { mockStudentAssignments } from '../components/mockStudentData';

export default function StudentAssignments() {
  // Assignments state
  const [assignments, setAssignments] = useState(mockStudentAssignments);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'submitted' | 'graded'

  // Modal State
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  // Snackbar Toast
  const [toastMessage, setToastMessage] = useState(null);

  // Counts for filter pills
  const pendingCount = assignments.filter((a) => a.status === 'pending').length;
  const submittedCount = assignments.filter((a) => a.status === 'submitted').length;
  const gradedCount = assignments.filter((a) => a.status === 'graded').length;

  // Filter logic
  const filteredAssignments = assignments.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.teacher.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.topic && a.topic.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (statusFilter === 'all') return true;
    if (statusFilter === 'pending') return a.status === 'pending';
    if (statusFilter === 'submitted') return a.status === 'submitted';
    if (statusFilter === 'graded') return a.status === 'graded';
    return true;
  });

  const handleOpenDetail = (item) => setSelectedAssignment(item);

  const handleAssignmentSubmitted = (id, file, note) => {
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status: 'submitted',
              statusLabel: 'Sudah Dikumpulkan',
              submittedAt: 'Baru saja',
              submittedFile: file,
              studentNote: note
            }
          : a
      )
    );
    setToastMessage('Tugas berhasil dikumpulkan ke guru pengampu!');
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* 1. Header Row */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 2 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 600, fontSize: '1.05rem', color: 'grey.900' }}>
            Tugas & Penugasan
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 400 }}>
            Kelas 7-A • Semester Ganjil
          </Typography>
        </Box>

        {pendingCount > 0 ? (
          <Chip
            icon={<IconClock size="12px" color="#d84315" />}
            label={`${pendingCount} Perlu Dikerjakan`}
            size="small"
            sx={{
              bgcolor: 'orange.light',
              color: 'orange.dark',
              fontWeight: 500,
              fontSize: '0.68rem',
              height: '24px',
              borderRadius: '6px'
            }}
          />
        ) : (
          <Chip
            icon={<IconCheck size="12px" color="#2e7d32" />}
            label="Semua Tuntas"
            size="small"
            sx={{
              bgcolor: 'success.light',
              color: 'success.dark',
              fontWeight: 500,
              fontSize: '0.68rem',
              height: '24px',
              borderRadius: '6px'
            }}
          />
        )}
      </Stack>

      <Stack spacing={2}>
        {/* 2. Search Input */}
        <TextField
          fullWidth
          size="small"
          placeholder="Cari judul tugas, mapel, atau topik..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <IconSearch size="18px" color="#9e9e9e" />
                </InputAdornment>
              )
            }
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '14px',
              bgcolor: 'background.paper',
              fontSize: '0.85rem'
            }
          }}
        />

        {/* 3. Filter Category Pills (Horizontal Scrollable Strip, No Clumsy Wrapping) */}
        <Box
          sx={{
            display: 'flex',
            overflowX: 'auto',
            gap: 1,
            py: 0.5,
            px: 0.25,
            flexWrap: 'nowrap',
            WebkitOverflowScrolling: 'touch',
            '&::-webkit-scrollbar': { display: 'none' },
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          {[
            { key: 'all', label: `Semua (${assignments.length})` },
            { key: 'pending', label: `Perlu Dikerjakan (${pendingCount})` },
            { key: 'submitted', label: `Terkirim (${submittedCount})` },
            { key: 'graded', label: `Dinilai (${gradedCount})` }
          ].map((cat) => (
            <Chip
              key={cat.key}
              label={cat.label}
              onClick={() => setStatusFilter(cat.key)}
              sx={{
                flexShrink: 0,
                fontWeight: statusFilter === cat.key ? 600 : 400,
                fontSize: '0.74rem',
                bgcolor: statusFilter === cat.key ? 'primary.main' : 'grey.100',
                color: statusFilter === cat.key ? '#ffffff' : 'grey.700',
                borderRadius: '10px',
                height: '32px',
                px: 0.75,
                cursor: 'pointer',
                transition: 'all 0.16s ease',
                boxShadow: statusFilter === cat.key ? '0 2px 8px rgba(103, 58, 183, 0.22)' : 'none',
                '&:hover': {
                  bgcolor: statusFilter === cat.key ? 'primary.dark' : 'grey.200'
                }
              }}
            />
          ))}
        </Box>

        {/* 4. Assignment Cards Stream or Empty State */}
        {filteredAssignments.length === 0 ? (
          <Card
            elevation={0}
            sx={{
              p: 3.5,
              textAlign: 'center',
              borderRadius: '20px',
              bgcolor: 'grey.50',
              border: '1.5px dashed',
              borderColor: 'grey.300',
              mt: 1
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 1.5
              }}
            >
              <TaskIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />
            </Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.92rem', mb: 0.5 }}>
              {statusFilter === 'pending'
                ? 'Semua Tugas Telah Selesai!'
                : statusFilter === 'submitted'
                ? 'Belum Ada Tugas yang Terkirim'
                : statusFilter === 'graded'
                ? 'Belum Ada Tugas yang Dinilai'
                : 'Tidak Ada Tugas Ditemukan'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', maxWidth: 280, mx: 'auto', lineHeight: 1.5 }}>
              {statusFilter === 'pending'
                ? 'Hebat! Kamu telah mengumpulkan seluruh tugas aktif. Nikmati waktu istirahat atau pelajari materi berikutnya.'
                : 'Coba ubah kata kunci pencarian atau pilih kategori status tugas lainnya.'}
            </Typography>
          </Card>
        ) : (
          <Stack spacing={1.75}>
            {filteredAssignments.map((assignment) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                onClick={() => handleOpenDetail(assignment)}
              />
            ))}
          </Stack>
        )}
      </Stack>

      {/* 5. Assignment Detail & Submission Bottom Sheet */}
      <AssignmentDetailModal
        open={Boolean(selectedAssignment)}
        assignment={selectedAssignment}
        onClose={() => setSelectedAssignment(null)}
        onAssignmentSubmitted={handleAssignmentSubmitted}
      />

      {/* 6. Success Feedback Toast */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 80, sm: 24 } }}
      >
        <Alert
          onClose={() => setToastMessage(null)}
          severity="success"
          variant="filled"
          sx={{ width: '100%', borderRadius: '12px', fontWeight: 600 }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
