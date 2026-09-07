// ==============================|| MATERIALS PAGE (PENGELOLAAN MATERI AJAR) ||============================== //

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// project imports
import ActiveClassBanner from 'ui-component/cards/ActiveClassBanner';
import Modal from 'ui-component/extended/Modal';
import ClassGrid from 'ui-component/cards/ClassGrid';
import useConfig from 'hooks/useConfig';

// shared tab component
import MaterialsTab from './MaterialsTab';
import { mockClassesData } from 'views/teacher/classes/mockClassesData';

export default function MaterialsPage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchParams, setSearchParams] = useSearchParams();
  const classParam = searchParams.get('class');

  // Master Classes & Materials State
  const [classesData, setClassesData] = useState(mockClassesData);

  // Selected Class State
  const initialClassId = classParam && classesData.some((c) => c.id === classParam)
    ? classParam
    : classesData[0].id;

  const [selectedClassId, setSelectedClassId] = useState(initialClassId);
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);

  // Toast State
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  const handleCloseToast = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };

  // Sync URL search params
  useEffect(() => {
    if (classParam && classesData.some((c) => c.id === classParam)) {
      setSelectedClassId(classParam);
    }
  }, [classParam, classesData]);

  // Current active class object
  const currentClass = useMemo(() => {
    return classesData.find((c) => c.id === selectedClassId) || classesData[0];
  }, [classesData, selectedClassId]);

  // Handle Class Switch
  const handleSelectClass = (cls) => {
    setSelectedClassId(cls.id);
    setSearchParams({ class: cls.id });
    setIsClassModalOpen(false);
    showToast(`Beralih ke kelas ${cls.name}`, 'info');
  };

  // Handle updating materials for a class
  const handleMaterialsUpdate = (classId, updatedMaterials) => {
    setClassesData((prev) =>
      prev.map((cls) => (cls.id === classId ? { ...cls, materials: updatedMaterials } : cls))
    );
  };

  return (
    <Box sx={{ minHeight: '100%' }}>
      {/* 1. Active Class Sticky Header Banner (Same standard as Attendance) */}
      <ActiveClassBanner
        currentClass={currentClass}
        onChangeClass={() => setIsClassModalOpen(true)}
      />

      {/* 2. Materials Management Section (Identical to Classes Materi Ajar Tab) */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3 },
          bgcolor: 'background.paper',
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`
        }}
      >
        <MaterialsTab
          classData={currentClass}
          onMaterialsUpdate={handleMaterialsUpdate}
          showToast={showToast}
        />
      </Card>

      {/* 3. Class Selection Modal (Same modal as Attendance) */}
      <Modal
        open={isClassModalOpen}
        onClose={() => setIsClassModalOpen(false)}
        title="Pilih Kelas"
        subtitle="Silakan pilih salah satu kelas di bawah ini untuk mengelola dan menyiapkan materi pembelajaran."
        maxWidth="md"
        sx={{ borderRadius: `${borderRadius}px` }}
      >
        <Box sx={{ pt: 1, pb: 1 }}>
          <ClassGrid
            classes={classesData}
            selectedId={selectedClassId}
            onSelect={handleSelectClass}
            actionText="Pilih Kelas"
            actionActiveText="Kelas Aktif"
            showActiveState={true}
            showCoverImage={true}
          />
        </Box>
      </Modal>

      {/* 4. Feedback Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{
            width: '100%',
            fontWeight: 600,
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
