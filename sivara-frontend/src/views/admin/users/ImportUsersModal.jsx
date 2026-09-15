// ==============================|| IMPORT USERS MODAL (CSV BEST PRACTICE) ||============================== //

import { useState, useRef } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Paper from '@mui/material/Paper';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';

// assets & icons
import {
  IconDownload,
  IconFileUpload,
  IconFileSpreadsheet,
  IconCheck,
  IconTrash,
  IconAlertCircle,
  IconCircleCheck,
  IconChevronDown,
  IconChevronUp
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import useConfig from 'hooks/useConfig';
import {
  bulkCreateStudentsApi,
  bulkCreateTeachersApi,
  bulkCreateStaffApi
} from 'api/adminUsers';

// CSV Templates with UTF-8 BOM
const CSV_TEMPLATES = {
  student:
    '\uFEFFNama Lengkap,Email,NIS,Tingkat Kelas,Password\n' +
    '"I Kadek Arya Wiradana","kadek.arya@sivara.sch.id","3801","7","Sivara2026!"\n' +
    '"Ni Putu Sintya Dewi","putu.sintya@sivara.sch.id","3802","8","Sivara2026!"\n' +
    '"I Made Raditya Putra","made.raditya@sivara.sch.id","3803","9","Sivara2026!"\n',
  teacher:
    '\uFEFFNama Lengkap,Email,NIP,Mata Pelajaran,No HP,Password\n' +
    '"Drs. I Wayan Sudana, M.Pd.","wayan.sudana@sivara.sch.id","197805122005011003","Ilmu Pengetahuan Alam (IPA)","081234567890","Sivara2026!"\n' +
    '"Ni Ketut Ariani, S.Pd.","ketut.ariani@sivara.sch.id","198503202010012005","Matematika","081987654321","Sivara2026!"\n',
  staff:
    '\uFEFFNama Lengkap,Email,NIP,Unit Kerja,No HP,Password\n' +
    '"I Gede Suardana, S.Kom.","gede.suardana@sivara.sch.id","198904152015021001","IT & Operator Dapodik","082123456789","Sivara2026!"\n' +
    '"Ni Made Artini, A.Md.","made.artini@sivara.sch.id","199108252018012004","Tata Usaha & Kepegawaian","085712345678","Sivara2026!"\n'
};

/**
 * Robust CSV Line Parser compliant with RFC 4180
 */
function parseCSVToRows(text) {
  const rows = [];
  let row = [''];
  let inQuotes = false;

  let cleanText = text;
  if (cleanText.charCodeAt(0) === 0xfeff) {
    cleanText = cleanText.slice(1);
  }

  for (let i = 0; i < cleanText.length; i++) {
    const c = cleanText[i];
    const nextC = cleanText[i + 1];

    if (c === '"') {
      if (inQuotes && nextC === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      row.push('');
    } else if ((c === '\r' || c === '\n') && !inQuotes) {
      if (c === '\r' && nextC === '\n') i++;
      rows.push(row);
      row = [''];
    } else {
      row[row.length - 1] += c;
    }
  }
  if (row.length > 1 || (row.length === 1 && row[0].trim() !== '')) {
    rows.push(row);
  }
  return rows;
}

export default function ImportUsersModal({
  open,
  onClose,
  userType = 'student', // 'student' | 'teacher' | 'staff'
  onSuccess
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const fileInputRef = useRef(null);

  // States
  const [selectedFile, setSelectedFile] = useState(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultSummary, setResultSummary] = useState(null);
  const [showGuidelines, setShowGuidelines] = useState(false);

  const roleLabel =
    userType === 'student'
      ? 'Siswa'
      : userType === 'teacher'
        ? 'Guru'
        : 'Tenaga Kependidikan (Tendik)';

  // Reset modal state
  const handleReset = () => {
    setSelectedFile(null);
    setParsedRows([]);
    setValidationErrors([]);
    setResultSummary(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleModalClose = () => {
    handleReset();
    onClose();
  };

  // Download template CSV
  const handleDownloadTemplate = () => {
    const content = CSV_TEMPLATES[userType] || CSV_TEMPLATES.student;
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `template_import_${userType}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Handle File Input
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      setValidationErrors(['Hanya berkas format .CSV yang didukung.']);
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result;
      if (typeof text === 'string') {
        processCSV(text);
      }
    };
    reader.readAsText(file);
  };

  // Process CSV & Validate
  const processCSV = (text) => {
    const rawRows = parseCSVToRows(text);
    if (rawRows.length < 2) {
      setValidationErrors(['Berkas CSV kosong atau tidak memiliki baris data.']);
      setParsedRows([]);
      return;
    }

    const header = rawRows[0].map((h) => h.trim().toLowerCase());
    const dataLines = rawRows.slice(1).filter((r) => r.some((cell) => cell.trim() !== ''));

    const errors = [];
    const items = [];

    dataLines.forEach((row, idx) => {
      const rowNum = idx + 2;
      const getVal = (colNames) => {
        for (const name of colNames) {
          const foundIdx = header.findIndex((h) => h.includes(name));
          if (foundIdx !== -1 && row[foundIdx] !== undefined) {
            return row[foundIdx].trim();
          }
        }
        return '';
      };

      const fullName = getVal(['nama', 'name']);
      const email = getVal(['email']);
      const idNumber = getVal(['nis', 'nip', 'id', 'nomor']);
      const grade = getVal(['tingkat', 'kelas', 'grade']);
      const specialization = getVal(['mapel', 'mata pelajaran', 'keahlian']);
      const department = getVal(['unit', 'kerja', 'jabatan', 'departemen']);
      const password = getVal(['password', 'sandi']) || 'Sivara2026!';

      const rowErrors = [];

      if (!fullName) {
        rowErrors.push('Nama tidak boleh kosong');
      }

      if (!email) {
        rowErrors.push('Email tidak boleh kosong');
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        rowErrors.push('Format email tidak valid');
      }

      if (userType === 'student') {
        const cleanGrade = grade ? grade.replace(/[^0-9]/g, '') : '7';
        if (!['7', '8', '9'].includes(cleanGrade)) {
          rowErrors.push('Tingkat kelas harus 7, 8, atau 9');
        }

        items.push({
          rowNum,
          fullName,
          email,
          IDNumber: idNumber || undefined,
          grade: cleanGrade || '7',
          password,
          errors: rowErrors,
          isValid: rowErrors.length === 0
        });
      } else if (userType === 'teacher') {
        items.push({
          rowNum,
          fullName,
          email,
          IDNumber: idNumber || undefined,
          employeeNumber: idNumber || undefined,
          specialization: specialization || 'Umum',
          phoneNumber: getVal(['hp', 'phone', 'telepon']) || undefined,
          password,
          errors: rowErrors,
          isValid: rowErrors.length === 0
        });
      } else if (userType === 'staff') {
        items.push({
          rowNum,
          fullName,
          email,
          IDNumber: idNumber || undefined,
          department: department || 'Tata Usaha & Kepegawaian',
          role: 'ADMIN',
          password,
          errors: rowErrors,
          isValid: rowErrors.length === 0
        });
      }

      if (rowErrors.length > 0) {
        errors.push(`Baris ${rowNum}: ${rowErrors.join(', ')}`);
      }
    });

    setParsedRows(items);
    setValidationErrors(errors);
  };

  // Submit parsed valid items to backend API
  const handleExecuteImport = async () => {
    const validItems = parsedRows.filter((r) => r.isValid);
    if (validItems.length === 0) return;

    setIsSubmitting(true);
    setResultSummary(null);

    try {
      let res;
      if (userType === 'student') {
        const payload = validItems.map((s) => ({
          fullName: s.fullName,
          email: s.email,
          password: s.password,
          IDNumber: s.IDNumber,
          grade: s.grade
        }));
        res = await bulkCreateStudentsApi(payload);
      } else if (userType === 'teacher') {
        const payload = validItems.map((t) => ({
          fullName: t.fullName,
          email: t.email,
          password: t.password,
          IDNumber: t.IDNumber,
          employeeNumber: t.employeeNumber,
          specialization: t.specialization,
          phoneNumber: t.phoneNumber
        }));
        res = await bulkCreateTeachersApi(payload);
      } else if (userType === 'staff') {
        const payload = validItems.map((st) => ({
          fullName: st.fullName,
          email: st.email,
          password: st.password,
          IDNumber: st.IDNumber,
          role: 'ADMIN'
        }));
        res = await bulkCreateStaffApi(payload);
      }

      const summary = {
        total: validItems.length,
        success:
          res?.successfulCreations ??
          res?.successCount ??
          res?.createdTeachers?.length ??
          res?.createdStudents?.length ??
          validItems.length,
        failed: res?.failedCreations ?? res?.failureCount ?? res?.errors?.length ?? 0,
        errors: res?.errors || []
      };

      setResultSummary(summary);

      if (summary.success > 0 && onSuccess) {
        onSuccess(summary);
      }
    } catch (err) {
      setResultSummary({
        total: validItems.length,
        success: 0,
        failed: validItems.length,
        errors: [{ error: err?.response?.data?.message || err?.message || 'Gagal mengimpor data' }]
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const invalidCount = parsedRows.length - validCount;

  return (
    <Modal
      open={open}
      onClose={handleModalClose}
      title={`Import Data ${roleLabel} (CSV)`}
      maxWidth="md"
    >
      <Stack spacing={2.5}>
        {/* Step 1: Guidance & Template Download */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: `${borderRadius}px`,
            bgcolor: 'grey.50',
            border: `1px solid ${theme.palette.grey[200]}`
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1.5}
          >
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Format Berkas Template CSV
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                Unduh template resmi untuk memastikan format kolom dan baris sesuai standar sistem.
              </Typography>
            </Box>

            <Button
              variant="outlined"
              color="secondary"
              size="small"
              startIcon={<IconDownload size="16px" />}
              onClick={handleDownloadTemplate}
              sx={{ borderRadius: '8px', minHeight: '36px', px: 2, fontWeight: 600, whiteSpace: 'nowrap' }}
            >
              Unduh Template .CSV
            </Button>
          </Stack>

          {/* Guidelines Toggle */}
          <Box sx={{ mt: 1 }}>
            <Button
              size="small"
              variant="text"
              onClick={() => setShowGuidelines(!showGuidelines)}
              endIcon={showGuidelines ? <IconChevronUp size="14px" /> : <IconChevronDown size="14px" />}
              sx={{ fontSize: '0.75rem', p: 0, color: 'text.secondary' }}
            >
              {showGuidelines ? 'Sembunyikan Petunjuk Format' : 'Lihat Petunjuk Format Kolom'}
            </Button>
            <Collapse in={showGuidelines}>
              <Box sx={{ mt: 1.5, p: 1.5, bgcolor: 'background.paper', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                <Typography variant="caption" component="div" sx={{ color: 'text.primary', lineHeight: 1.7 }}>
                  {userType === 'student' && (
                    <>
                      • <strong>Nama Lengkap</strong>: Wajib diisi.<br />
                      • <strong>Email</strong>: Wajib diisi, unik, dan format valid (contoh: siswa@sivara.sch.id).<br />
                      • <strong>NIS / Nomor Induk</strong>: Opsional, nomor induk siswa.<br />
                      • <strong>Tingkat Kelas</strong>: Wajib angka (7, 8, atau 9).<br />
                      • <strong>Password</strong>: Opsional, otomatis menggunakan <code>Sivara2026!</code> jika dikosongkan.
                    </>
                  )}
                  {userType === 'teacher' && (
                    <>
                      • <strong>Nama Lengkap</strong>: Wajib diisi (beserta gelar jika ada).<br />
                      • <strong>Email</strong>: Wajib diisi dan unik.<br />
                      • <strong>NIP</strong>: Opsional, nomor identitas pegawai.<br />
                      • <strong>Mata Pelajaran</strong>: Mapel utama yang diampu.<br />
                      • <strong>Password</strong>: Opsional (default: <code>Sivara2026!</code>).
                    </>
                  )}
                  {userType === 'staff' && (
                    <>
                      • <strong>Nama Lengkap</strong>: Wajib diisi.<br />
                      • <strong>Email</strong>: Wajib diisi dan unik.<br />
                      • <strong>NIP</strong>: Nomor identitas staf.<br />
                      • <strong>Unit Kerja</strong>: Contoh: Tata Usaha, Perpustakaan, IT Dapodik.<br />
                      • <strong>Password</strong>: Opsional (default: <code>Sivara2026!</code>).
                    </>
                  )}
                </Typography>
              </Box>
            </Collapse>
          </Box>
        </Paper>

        {/* Step 2: Upload Area */}
        <input
          type="file"
          accept=".csv,text/csv"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        {!selectedFile ? (
          <Card
            variant="outlined"
            onClick={() => fileInputRef.current?.click()}
            sx={{
              p: 3.5,
              textAlign: 'center',
              borderStyle: 'dashed',
              borderWidth: 2,
              borderColor: theme.palette.grey[300],
              borderRadius: `${borderRadius}px`,
              cursor: 'pointer',
              bgcolor: 'grey.50',
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: 'secondary.main',
                bgcolor: 'secondary.lighter'
              }
            }}
          >
            <Stack spacing={1.5} alignItems="center">
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: '50%',
                  bgcolor: 'background.paper',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }}
              >
                <IconFileUpload size="28px" color={theme.palette.secondary.main} />
              </Box>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  Pilih Berkas CSV atau Seret ke Sini
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                  Mendukung file berekstensi .CSV (maksimal 5 MB)
                </Typography>
              </Box>
            </Stack>
          </Card>
        ) : (
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[300]}`,
              bgcolor: 'background.paper'
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box sx={{ p: 1, borderRadius: '8px', bgcolor: 'secondary.lighter', color: 'secondary.dark' }}>
                  <IconFileSpreadsheet size="24px" />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {selectedFile.name}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {(selectedFile.size / 1024).toFixed(1)} KB • {parsedRows.length} baris terdeteksi
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => fileInputRef.current?.click()}
                  sx={{ borderRadius: '6px', fontSize: '0.75rem' }}
                >
                  Ganti File
                </Button>
                <Button
                  size="small"
                  color="error"
                  variant="text"
                  onClick={handleReset}
                  startIcon={<IconTrash size="15px" />}
                  sx={{ borderRadius: '6px', fontSize: '0.75rem' }}
                >
                  Hapus
                </Button>
              </Stack>
            </Stack>
          </Paper>
        )}

        {/* Step 3: Parse Result Summary */}
        {parsedRows.length > 0 && (
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Hasil Validasi Pra-Impor:
              </Typography>
              <Chip
                label={`${validCount} Siap Diimpor`}
                size="small"
                color="success"
                sx={{ fontWeight: 600, fontSize: '0.75rem' }}
              />
              {invalidCount > 0 && (
                <Chip
                  label={`${invalidCount} Baris Tidak Valid`}
                  size="small"
                  color="error"
                  sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                />
              )}
            </Stack>

            {/* Validation Errors Notice */}
            {validationErrors.length > 0 && (
              <Alert severity="warning" sx={{ mb: 1.5, py: 0.5, fontSize: '0.8125rem' }}>
                Ditemukan {validationErrors.length} baris yang tidak lengkap atau memiliki format keliru. Baris tersebut akan dilewati saat proses impor.
              </Alert>
            )}

            {/* Preview Table */}
            <TableContainer
              component={Paper}
              variant="outlined"
              sx={{
                maxHeight: 280,
                borderRadius: `${borderRadius}px`,
                borderColor: theme.palette.grey[200]
              }}
            >
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'grey.50' }}>
                    <TableCell sx={{ fontWeight: 600, width: 60 }}>No</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Nama Lengkap</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {userType === 'student' ? 'Kelas' : userType === 'teacher' ? 'Mapel' : 'Unit Kerja'}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }} align="center">
                      Status
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {parsedRows.slice(0, 50).map((row, idx) => (
                    <TableRow key={idx} sx={{ bgcolor: row.isValid ? 'inherit' : 'error.lighter' }}>
                      <TableCell sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>{row.rowNum}</TableCell>
                      <TableCell sx={{ fontWeight: 500, fontSize: '0.8125rem' }}>{row.fullName || '-'}</TableCell>
                      <TableCell sx={{ fontSize: '0.8125rem' }}>{row.email || '-'}</TableCell>
                      <TableCell sx={{ fontSize: '0.8125rem' }}>
                        {userType === 'student'
                          ? `Kelas ${row.grade}`
                          : userType === 'teacher'
                            ? row.specialization
                            : row.department}
                      </TableCell>
                      <TableCell align="center">
                        {row.isValid ? (
                          <Chip label="Valid" size="small" color="success" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600 }} />
                        ) : (
                          <Chip
                            label={row.errors[0] || 'Error'}
                            size="small"
                            color="error"
                            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600 }}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {parsedRows.length > 50 && (
              <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                Menampilkan 50 baris pertama dari total {parsedRows.length} data.
              </Typography>
            )}
          </Box>
        )}

        {/* Step 4: Submission Results Card */}
        {resultSummary && (
          <Alert
            severity={resultSummary.failed === 0 ? 'success' : resultSummary.success > 0 ? 'warning' : 'error'}
            icon={resultSummary.failed === 0 ? <IconCircleCheck size="20px" /> : <IconAlertCircle size="20px" />}
            sx={{ borderRadius: `${borderRadius}px` }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {resultSummary.failed === 0
                ? `Berhasil mengimpor ${resultSummary.success} data ${roleLabel}!`
                : `Selesai dengan catatan: ${resultSummary.success} berhasil, ${resultSummary.failed} gagal.`}
            </Typography>
            {resultSummary.errors?.length > 0 && (
              <Box sx={{ mt: 1, maxHeight: 100, overflowY: 'auto' }}>
                {resultSummary.errors.slice(0, 5).map((e, i) => (
                  <Typography key={i} variant="caption" component="div" sx={{ color: 'text.secondary' }}>
                    • {typeof e === 'string' ? e : e.error || JSON.stringify(e)}
                  </Typography>
                ))}
              </Box>
            )}
          </Alert>
        )}

        {/* Footer Actions */}
        <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ pt: 1 }}>
          <Button
            variant="outlined"
            color="secondary"
            onClick={handleModalClose}
            disabled={isSubmitting}
            sx={{ borderRadius: '8px', minHeight: '38px', px: 2.5 }}
          >
            {resultSummary ? 'Tutup' : 'Batal'}
          </Button>

          {!resultSummary && (
            <Button
              variant="contained"
              color="secondary"
              onClick={handleExecuteImport}
              disabled={isSubmitting || validCount === 0}
              startIcon={isSubmitting ? <CircularProgress size="18px" color="inherit" /> : <IconCheck size="18px" />}
              sx={{ borderRadius: '8px', minHeight: '38px', px: 3, fontWeight: 600, boxShadow: 'none' }}
            >
              {isSubmitting ? 'Memproses Impor...' : `Impor ${validCount} Data ${roleLabel}`}
            </Button>
          )}
        </Stack>
      </Stack>
    </Modal>
  );
}

ImportUsersModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  userType: PropTypes.oneOf(['student', 'teacher', 'staff']),
  onSuccess: PropTypes.func
};
