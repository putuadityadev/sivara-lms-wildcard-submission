import { useState, useEffect } from 'react';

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
import CircularProgress from '@mui/material/CircularProgress';

// assets
import {
  IconSearch,
  IconBook,
  IconCheck
} from '@tabler/icons-react';

import { BookIllustration } from 'ui-component/illustrations/MetricIllustrations';

// student mobile components
import MaterialCard from '../components/MaterialCard';
import MaterialDetailModal from '../components/MaterialDetailModal';

// API
import { getAllMaterialsApi } from 'api/materials';

export default function StudentMaterials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadMaterials() {
      setLoading(true);
      try {
        const res = await getAllMaterialsApi();
        if (!isMounted) return;
        const list = Array.isArray(res) ? res : (res?.data || []);
        if (list && list.length > 0) {
          const mapped = list.map((m) => ({
            id: m.id,
            title: m.title,
            subject: m.subject?.name || 'Mata Pelajaran',
            teacher: m.creator?.fullName || 'Guru Pengampu',
            session: m.session ? `Pertemuan ${m.session.sessionNumber}` : 'Materi KBM',
            type: m.type?.toLowerCase() || 'pdf',
            size: m.fileSize ? `${(m.fileSize / 1024 / 1024).toFixed(1)} MB` : '1.5 MB',
            readTime: '15 mnt',
            downloadUrl: m.fileUrl || m.filePath || '#',
            description: m.description || '',
            isCompleted: false
          }));
          setMaterials(mapped);
        } else {
          setMaterials([]);
        }
      } catch (err) {
        console.error('Failed to load materials:', err);
        if (isMounted) setMaterials([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadMaterials();
    return () => {
      isMounted = false;
    };
  }, []);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'uncompleted' | 'completed' | 'pdf' | 'slides' | 'video'

  // Selected Material for Bottom Sheet
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  // Snackbar Toast
  const [toastMessage, setToastMessage] = useState(null);

  const completedCount = materials.filter((m) => m.isCompleted).length;
  const uncompletedCount = materials.length - completedCount;

  // Filter logic
  const filteredMaterials = materials.filter((m) => {
    const matchesSearch =
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.teacher.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.session && m.session.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (activeFilter === 'all') return true;
    if (activeFilter === 'completed') return m.isCompleted;
    if (activeFilter === 'uncompleted') return !m.isCompleted;
    if (activeFilter === 'pdf') return m.type === 'pdf';
    if (activeFilter === 'slides') return m.type === 'slides';
    if (activeFilter === 'video') return m.type === 'video';
    return true;
  });

  const handleToggleCompleted = (materialId) => {
    setMaterials((prev) =>
      prev.map((m) => {
        if (m.id === materialId) {
          const nextState = !m.isCompleted;
          setToastMessage(
            nextState
              ? 'Hebat! Materi telah ditandai selesai dipelajari.'
              : 'Status selesai dibatalkan.'
          );
          return { ...m, isCompleted: nextState };
        }
        return m;
      })
    );

    // Also update selected material state in modal
    setSelectedMaterial((prev) => (prev && prev.id === materialId ? { ...prev, isCompleted: !prev.isCompleted } : prev));
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* 1. Header Row */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 2 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 600, fontSize: '1.05rem', color: 'grey.900' }}>
            Materi Belajar
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 400 }}>
            Kelas 7-A • Semester Ganjil
          </Typography>
        </Box>

        <Chip
          icon={<IconCheck size="12px" color="#2e7d32" />}
          label={`${completedCount}/${materials.length} Dipelajari`}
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
      </Stack>

      <Stack spacing={2}>
        {/* 2. Search Input */}
        <TextField
          fullWidth
          size="small"
          placeholder="Cari materi, judul, atau topik..."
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

        {/* 3. Filter Category Pills (Horizontal Scrollable Strip, No Awkward Line Wraps) */}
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
            { key: 'all', label: `Semua (${materials.length})` },
            { key: 'uncompleted', label: `Belum Selesai (${uncompletedCount})` },
            { key: 'completed', label: `Selesai (${completedCount})` },
            { key: 'pdf', label: 'E-Book / PDF' },
            { key: 'slides', label: 'Slide PPT' },
            { key: 'video', label: 'Video Belajar' }
          ].map((cat) => (
            <Chip
              key={cat.key}
              label={cat.label}
              onClick={() => setActiveFilter(cat.key)}
              sx={{
                flexShrink: 0,
                fontWeight: activeFilter === cat.key ? 600 : 400,
                fontSize: '0.74rem',
                bgcolor: activeFilter === cat.key ? 'primary.main' : 'grey.100',
                color: activeFilter === cat.key ? '#ffffff' : 'grey.700',
                borderRadius: '10px',
                height: '32px',
                px: 0.75,
                cursor: 'pointer',
                transition: 'all 0.16s ease',
                boxShadow: activeFilter === cat.key ? '0 2px 8px rgba(103, 58, 183, 0.22)' : 'none',
                '&:hover': {
                  bgcolor: activeFilter === cat.key ? 'primary.dark' : 'grey.200'
                }
              }}
            />
          ))}
        </Box>

        {/* 4. Materials Cards Stream or Empty State */}
        {filteredMaterials.length === 0 ? (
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
              <BookIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />
            </Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.92rem', mb: 0.5 }}>
              Materi Tidak Ditemukan
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', maxWidth: 280, mx: 'auto', lineHeight: 1.5 }}>
              Coba gunakan kata kunci pencarian yang lain atau ubah filter format materi pembelajaran.
            </Typography>
          </Card>
        ) : (
          <Stack spacing={1.5}>
            {filteredMaterials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                onClick={() => setSelectedMaterial(material)}
              />
            ))}
          </Stack>
        )}
      </Stack>

      {/* 5. Material Detail Bottom Sheet */}
      <MaterialDetailModal
        open={Boolean(selectedMaterial)}
        material={selectedMaterial}
        onClose={() => setSelectedMaterial(null)}
        onToggleCompleted={handleToggleCompleted}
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
