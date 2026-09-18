import { useState, useEffect, useCallback } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';

// project imports
import useConfig from 'hooks/useConfig';
import { getSupervisionsApi } from 'api/supervision';
import { adaptSupervision } from './supervisionAdapter';

// sub-components
import SupervisionHeaderBanner from './SupervisionHeaderBanner';
import SupervisionMetricCards from './SupervisionMetricCards';
import SupervisionListTable from './SupervisionListTable';
import SupervisionScheduleTimeline from './SupervisionScheduleTimeline';
import SupervisionActionPlanTab from './SupervisionActionPlanTab';
import SupervisionAssessmentModal from './SupervisionAssessmentModal';
import ScheduleSupervisionModal from './ScheduleSupervisionModal';
import SupervisionDetailModal from './SupervisionDetailModal';
import SupervisionPrintDocumentModal from './SupervisionPrintDocumentModal';
import useAuth from 'hooks/useAuth';

export default function PrincipalTeachers() {
  const theme = useTheme();
  const { user } = useAuth();
  const {
    state: { borderRadius }
  } = useConfig();

  const now = new Date();
  const currentYear = now.getFullYear();
  const isSecondSemester = now.getMonth() >= 0 && now.getMonth() <= 5;
  const activeAcademicPeriod = {
    year: user?.academicYear || `${isSecondSemester ? currentYear - 1 : currentYear}/${isSecondSemester ? currentYear : currentYear + 1}`,
    semester: user?.semester || (isSecondSemester ? 'Semester Genap' : 'Semester Ganjil')
  };

  // Active Tab: 0 = Matriks & Penilaian, 1 = Jadwal Kunjungan Kelas, 2 = RTL & Pembinaan
  const [activeTab, setActiveTab] = useState(0);

  // Core Supervisi Data
  const [supervisions, setSupervisions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch supervisions from backend
  const fetchSupervisions = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getSupervisionsApi({ limit: 100 });
      const rawList = Array.isArray(response) ? response : (response?.data || response?.items || []);
      if (rawList && rawList.length > 0) {
        const adapted = rawList.map(adaptSupervision).filter(Boolean);
        setSupervisions(adapted);
      } else {
        setSupervisions([]);
      }
    } catch (err) {
      console.error('Failed to fetch supervisions from backend:', err);
      setSupervisions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSupervisions();
  }, [fetchSupervisions]);

  // Modal States
  const [isAssessmentOpen, setIsAssessmentOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const [selectedSupervision, setSelectedSupervision] = useState(null);
  const [printMode, setPrintMode] = useState('all'); // 'single' | 'all'

  // Toast Feedback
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

  // Handlers
  const handleOpenAssessment = (item) => {
    setSelectedSupervision(item);
    setIsAssessmentOpen(true);
  };

  const handleOpenDetail = (item) => {
    setSelectedSupervision(item);
    setIsDetailOpen(true);
  };

  const handleOpenSinglePrint = (item) => {
    setSelectedSupervision(item);
    setPrintMode('single');
    setIsPrintOpen(true);
  };

  const handleOpenAllPrint = () => {
    setSelectedSupervision(null);
    setPrintMode('all');
    setIsPrintOpen(true);
  };

  // Save new schedule
  const handleSaveSchedule = (newSchedule) => {
    fetchSupervisions();
    showToast(`Jadwal supervisi untuk ${newSchedule.teacherName || 'Guru'} (${newSchedule.subject || 'Mapel'}) berhasil disimpan.`);
  };

  // Save assessment evaluation
  const handleSaveAssessment = (updatedData) => {
    fetchSupervisions();
    showToast(`Hasil penilaian supervisi berhasil diperbarui (Skor: ${updatedData.finalScore} - ${updatedData.predicate}).`);
  };

  return (
    <Box>
      {/* 1. Official Header Title & Academic Period */}
      <SupervisionHeaderBanner
        period={activeAcademicPeriod}
        onOpenScheduleModal={() => setIsScheduleOpen(true)}
        onOpenPrintModal={handleOpenAllPrint}
      />

      {/* 2. Tab Navigation */}
      <Box sx={{ mb: 2.5, borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
        <Tabs
          value={activeTab}
          onChange={(e, val) => setActiveTab(val)}
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              minHeight: 48,
              px: 2
            }
          }}
        >
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>Daftar & Penilaian Guru</span>
                <Chip
                  label={supervisions.length}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    bgcolor: activeTab === 0 ? 'primary.main' : 'grey.200',
                    color: activeTab === 0 ? '#ffffff' : 'text.secondary'
                  }}
                />
              </Box>
            }
          />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>Jadwal Kunjungan Kelas</span>
                <Chip
                  label={supervisions.filter((s) => s.status !== 'completed').length}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    bgcolor: activeTab === 1 ? 'primary.main' : 'grey.200',
                    color: activeTab === 1 ? '#ffffff' : 'text.secondary'
                  }}
                />
              </Box>
            }
          />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>Rencana Tindak Lanjut (RTL)</span>
                <Chip
                  label={`${supervisions.filter((s) => s.aspects?.feedback?.rencanaTindakLanjut || s.status === 'waiting_feedback' || s.status === 'completed').length} Program`}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    bgcolor: activeTab === 2 ? 'primary.main' : 'grey.200',
                    color: activeTab === 2 ? '#ffffff' : 'text.secondary'
                  }}
                />
              </Box>
            }
          />
        </Tabs>
      </Box>

      {/* 3. Tab Panels */}
      {isLoading ? (
        <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
          <Skeleton variant="text" width="30%" height={36} sx={{ mb: 2 }} />
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} variant="rectangular" height={52} sx={{ mb: 1.5, borderRadius: '6px' }} />
          ))}
        </Box>
      ) : (
        <>
          {activeTab === 0 && (
            <SupervisionListTable
              supervisions={supervisions}
              onOpenAssessment={handleOpenAssessment}
              onOpenPrint={handleOpenSinglePrint}
            />
          )}

          {activeTab === 1 && (
            <SupervisionScheduleTimeline
              supervisions={supervisions}
              onOpenAssessment={handleOpenAssessment}
            />
          )}

          {activeTab === 2 && (
            <SupervisionActionPlanTab
              supervisions={supervisions}
            />
          )}
        </>
      )}

      {/* 4. Bottom Metric Cards Summary (Kept at bottom so table is immediately visible) */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.500', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 1.5 }}>
          Ringkasan Metrik Supervisi Periode Aktif
        </Typography>
        <SupervisionMetricCards supervisions={supervisions} />
      </Box>

      {/* 5. Interactive Modals */}
      {isAssessmentOpen && selectedSupervision && (
        <SupervisionAssessmentModal
          open={isAssessmentOpen}
          onClose={() => setIsAssessmentOpen(false)}
          supervisionItem={selectedSupervision}
          onSaveAssessment={handleSaveAssessment}
        />
      )}

      <ScheduleSupervisionModal
        open={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
        onSaveSchedule={handleSaveSchedule}
      />

      {isDetailOpen && selectedSupervision && (
        <SupervisionDetailModal
          open={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          supervisionItem={selectedSupervision}
          onEdit={handleOpenAssessment}
          onPrint={handleOpenSinglePrint}
          onToast={showToast}
        />
      )}

      <SupervisionPrintDocumentModal
        open={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        supervisionItem={printMode === 'single' ? selectedSupervision : null}
        allSupervisions={supervisions}
      />

      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled" sx={{ width: '100%', borderRadius: '8px' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
