// ==============================|| IMPORT USERS MODAL (CSV BEST PRACTICE) ||============================== //

import { useState, useRef, useEffect, useMemo } from 'react';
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
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';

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
import { getClassesApi } from 'api/adminAcademic';
import { getErrorMessage } from 'utils/errorMessage';

// CSV Templates with UTF-8 BOM
const CSV_TEMPLATES = {
  student:
    '\uFEFFNama Lengkap,Email,NIS,Jenis Kelamin,Tingkat Kelas,Password\n' +
    '"I Kadek Arya Wiradana","kadek.arya@sivara.sch.id","3801","L","7","Sivara2026!"\n' +
    '"Ni Putu Sintya Dewi","putu.sintya@sivara.sch.id","3802","P","8","Sivara2026!"\n' +
    '"I Made Raditya Putra","made.raditya@sivara.sch.id","3803","L","9","Sivara2026!"\n',
  teacher:
    '\uFEFFNama Lengkap,Email,NIP,Jenis Kelamin,Mata Pelajaran,No HP,Password\n' +
    '"Drs. I Wayan Sudana, M.Pd.","wayan.sudana@sivara.sch.id","197805122005011003","L","Ilmu Pengetahuan Alam (IPA)","081234567890","Sivara2026!"\n' +
    '"Ni Ketut Ariani, S.Pd.","ketut.ariani@sivara.sch.id","198503202010012005","P","Matematika","081987654321","Sivara2026!"\n',
  staff:
    '\uFEFFNama Lengkap,Email,NIP,Jenis Kelamin,Unit Kerja,No HP,Password\n' +
    '"I Gede Suardana, S.Kom.","gede.suardana@sivara.sch.id","198904152015021001","L","IT & Operator Dapodik","082123456789","Sivara2026!"\n' +
    '"Ni Made Artini, A.Md.","made.artini@sivara.sch.id","199108252018012004","P","Tata Usaha & Kepegawaian","085712345678","Sivara2026!"\n'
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
  userType = 'student', // 'student' | 'teacher' | 'staff' | 'principal'
  classes = [],
  onSuccess
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const fileInputRef = useRef(null);

  // Classes state (with fallback API fetch)
  const [internalClasses, setInternalClasses] = useState(classes || []);

  useEffect(() => {
    if (classes && classes.length > 0) {
      setInternalClasses(classes);
    } else if (open && userType === 'student') {
      getClassesApi()
        .then((res) => {
          const raw = Array.isArray(res) ? res : res?.data || [];
          setInternalClasses(raw);
        })
        .catch(() => {});
    }
  }, [classes, open, userType]);

  const classList = useMemo(() => {
    const list = internalClasses && internalClasses.length > 0 ? internalClasses : [];
    return list.map((c) => ({
      id: c.id,
      name: c.name || c.label || `Kelas ${c.id}`,
      level: c.level || (c.name ? c.name.replace(/[^0-9]/g, '') : '7')
    }));
  }, [internalClasses]);

  // States for Rombel selection in download template
  const [includeRombel, setIncludeRombel] = useState(false);
  const [selectedRombelId, setSelectedRombelId] = useState('');

  // Auto-select first class when includeRombel is toggled or classes loaded
  useEffect(() => {
    if (includeRombel && !selectedRombelId && classList.length > 0) {
      setSelectedRombelId(classList[0].id);
    }
  }, [includeRombel, selectedRombelId, classList]);

  const selectedClassObj = useMemo(() => {
    return classList.find((c) => c.id === selectedRombelId) || null;
  }, [classList, selectedRombelId]);

  // File & Parsing States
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
    setIncludeRombel(false);
    setSelectedRombelId('');
    onClose();
  };

  // Download template CSV
  const handleDownloadTemplate = () => {
    let content = '';
    let filename = `template_import_${userType}.csv`;

    if (userType === 'student') {
      if (includeRombel && selectedClassObj) {
        const rombelName = selectedClassObj.name;
        const gradeLevel = selectedClassObj.level || '7';
        content =
          '\uFEFFNama Lengkap,Email,NIS,Jenis Kelamin,Tingkat Kelas,Password,Rombel\n' +
          `"I Kadek Arya Wiradana","kadek.arya@sivara.sch.id","3801","L","${gradeLevel}","Sivara2026!","${rombelName}"\n` +
          `"Ni Putu Sintya Dewi","putu.sintya@sivara.sch.id","3802","P","${gradeLevel}","Sivara2026!","${rombelName}"\n` +
          `"I Made Raditya Putra","made.raditya@sivara.sch.id","3803","L","${gradeLevel}","Sivara2026!","${rombelName}"\n`;
        const sanitizedRombel = rombelName.replace(/[^a-zA-Z0-9_-]/g, '_');
        filename = `template_import_siswa_${sanitizedRombel}.csv`;
      } else {
        content = CSV_TEMPLATES.student;
        filename = 'template_import_siswa.csv';
      }
    } else {
      content = CSV_TEMPLATES[userType] || CSV_TEMPLATES.student;
      filename = `template_import_${userType}.csv`;
    }

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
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

  // Helper to match rombel string with database classes
  const findMatchingClass = (inputStr) => {
    if (!inputStr || !classList || classList.length === 0) return null;
    const clean = inputStr.trim().toLowerCase();

    // 1. Exact ID match
    const byId = classList.find((c) => c.id && c.id.toLowerCase() === clean);
    if (byId) return byId;

    // 2. Exact Name match
    const byName = classList.find((c) => c.name && c.name.toLowerCase() === clean);
    if (byName) return byName;

    // 3. Normalized Name match: strip "kelas ", hyphens, and whitespace
    const normalize = (s) =>
      s
        .toLowerCase()
        .replace(/^kelas\s+/, '')
        .replace(/[-\s_]/g, '');
    const cleanNorm = normalize(clean);
    const byNormalized = classList.find((c) => c.name && normalize(c.name) === cleanNorm);
    if (byNormalized) return byNormalized;

    return null;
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

    // Precise column index finders
    const findColIdx = (predicate) => header.findIndex(predicate);

    const nameIdx = findColIdx((h) => h.includes('nama') || h.includes('name'));
    const emailIdx = findColIdx((h) => h.includes('email') || h.includes('surel'));
    const idIdx = findColIdx((h) => h === 'nis' || h === 'nip' || h.includes('induk') || h === 'id' || h.includes('nomor'));
    const genderIdx = findColIdx((h) =>
      h.includes('gender') ||
      h.includes('kelamin') ||
      h === 'jk' ||
      h === 'jk (l/p)' ||
      h.includes('jenis') ||
      h.includes('sex')
    );

    // Helper to normalize gender input
    const normalizeGender = (val) => {
      if (!val) return '';
      const clean = val.trim().toLowerCase();
      if (['l', 'laki-laki', 'laki - laki', 'laki', 'pria', 'male', 'm'].includes(clean)) return 'L';
      if (['p', 'perempuan', 'wanita', 'female', 'f'].includes(clean)) return 'P';
      return '';
    };

    // Distinguish between Grade (Tingkat) and Class/Rombel
    let gradeColIdx = findColIdx((h) => h.includes('tingkat') || h.includes('grade'));
    let rombelColIdx = findColIdx((h) => h.includes('rombel') || h.includes('rombongan'));

    // Fallbacks if neither had explicit 'tingkat' or 'rombel'
    if (gradeColIdx === -1 && rombelColIdx === -1) {
      gradeColIdx = findColIdx((h) => h.includes('kelas'));
    } else if (gradeColIdx === -1 && rombelColIdx !== -1) {
      const secondaryKelasIdx = findColIdx((h, idx) => idx !== rombelColIdx && h.includes('kelas'));
      if (secondaryKelasIdx !== -1) gradeColIdx = secondaryKelasIdx;
    } else if (rombelColIdx === -1 && gradeColIdx !== -1) {
      const separateKelasIdx = findColIdx((h, idx) => idx !== gradeColIdx && h.includes('kelas'));
      if (separateKelasIdx !== -1) rombelColIdx = separateKelasIdx;
    }

    const specializationIdx = findColIdx((h) => h.includes('mapel') || h.includes('mata pelajaran') || h.includes('keahlian'));
    const departmentIdx = findColIdx((h) => h.includes('unit') || h.includes('kerja') || h.includes('jabatan') || h.includes('departemen'));
    const phoneIdx = findColIdx((h) => h.includes('hp') || h.includes('phone') || h.includes('telepon') || h.includes('kontak'));
    const passwordIdx = findColIdx((h) => h.includes('password') || h.includes('sandi'));

    const errors = [];
    const items = [];

    dataLines.forEach((row, idx) => {
      const rowNum = idx + 2;
      const getVal = (colIdx) => (colIdx !== -1 && row[colIdx] !== undefined ? row[colIdx].trim() : '');

      const fullName = getVal(nameIdx);
      const email = getVal(emailIdx);
      const idNumber = getVal(idIdx);
      const rawGender = getVal(genderIdx);
      const genderVal = normalizeGender(rawGender);
      let gradeVal = getVal(gradeColIdx);
      const rawRombel = getVal(rombelColIdx);
      const specialization = getVal(specializationIdx);
      const department = getVal(departmentIdx);
      const phoneNumber = getVal(phoneIdx);
      const password = getVal(passwordIdx) || 'Sivara2026!';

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
        if (!genderVal) {
          rowErrors.push('Jenis kelamin wajib diisi ("L" untuk Laki-laki atau "P" untuk Perempuan)');
        }

        let classId = undefined;
        let matchedClassName = '';

        if (rawRombel) {
          const matchedClass = findMatchingClass(rawRombel);
          if (matchedClass) {
            classId = matchedClass.id;
            matchedClassName = matchedClass.name;
            // If grade column was omitted, infer from matched class level
            if (!gradeVal && matchedClass.level) {
              gradeVal = matchedClass.level;
            }
          } else {
            rowErrors.push(`Rombel "${rawRombel}" tidak ditemukan di database sekolah`);
          }
        }

        const cleanGrade = gradeVal ? gradeVal.replace(/[^0-9]/g, '') : '7';
        if (!['7', '8', '9'].includes(cleanGrade)) {
          rowErrors.push('Tingkat kelas harus 7, 8, atau 9');
        }

        items.push({
          rowNum,
          fullName,
          email,
          IDNumber: idNumber || undefined,
          gender: genderVal || '',
          grade: cleanGrade || '7',
          password,
          classId: classId || '',
          rombelName: matchedClassName || rawRombel || '',
          rombelRaw: rawRombel || '',
          errors: rowErrors,
          isValid: rowErrors.length === 0
        });
      } else if (userType === 'teacher') {
        items.push({
          rowNum,
          fullName,
          email,
          IDNumber: idNumber || undefined,
          gender: genderVal || undefined,
          employeeNumber: idNumber || undefined,
          specialization: specialization || 'Umum',
          phoneNumber: phoneNumber || undefined,
          password,
          errors: rowErrors,
          isValid: rowErrors.length === 0
        });
      } else if (userType === 'staff' || userType === 'principal') {
        items.push({
          rowNum,
          fullName,
          email,
          IDNumber: idNumber || undefined,
          gender: genderVal || undefined,
          department: department || 'Tata Usaha & Kepegawaian',
          role: userType === 'principal' ? 'PRINCIPAL' : 'ADMIN',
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
          gender: s.gender,
          grade: s.grade,
          classId: s.classId || undefined
        }));
        res = await bulkCreateStudentsApi(payload);
      } else if (userType === 'teacher') {
        const payload = validItems.map((t) => ({
          fullName: t.fullName,
          email: t.email,
          password: t.password,
          IDNumber: t.IDNumber,
          gender: t.gender,
          employeeNumber: t.employeeNumber,
          specialization: t.specialization,
          phoneNumber: t.phoneNumber
        }));
        res = await bulkCreateTeachersApi(payload);
      } else if (userType === 'staff' || userType === 'principal') {
        const payload = validItems.map((st) => ({
          fullName: st.fullName,
          email: st.email,
          password: st.password,
          IDNumber: st.IDNumber,
          gender: st.gender,
          role: st.role || 'ADMIN'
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
        errors: [{ error: getErrorMessage(err, 'Gagal mengimpor data ke database.') }]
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
        {/* ================= SECTION 1 (TOP): UNDUH TEMPLATE .CSV ================= */}
        <Paper
          elevation={0}
          sx={{
            p: 2.25,
            borderRadius: `${borderRadius}px`,
            bgcolor: 'grey.50',
            border: `1px solid ${theme.palette.grey[200]}`
          }}
        >
          <Stack spacing={2}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
            >
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  Unduh Berkas Template CSV
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                  Gunakan format berkas resmi agar data {roleLabel.toLowerCase()} terstruktur dan sesuai standar sistem.
                </Typography>
              </Box>

              <Button
                variant="contained"
                color="secondary"
                size="small"
                startIcon={<IconDownload size="16px" />}
                onClick={handleDownloadTemplate}
                sx={{
                  borderRadius: '8px',
                  minHeight: '36px',
                  px: 2.5,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  boxShadow: 'none'
                }}
              >
                Unduh Template .CSV
              </Button>
            </Stack>

            {/* Student specific: Checkbox & Dropdown for Rombel */}
            {userType === 'student' && (
              <Box
                sx={{
                  pt: 1.5,
                  borderTop: `1px dashed ${theme.palette.grey[300]}`
                }}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        color="secondary"
                        checked={includeRombel}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setIncludeRombel(checked);
                          if (checked && !selectedRombelId && classList.length > 0) {
                            setSelectedRombelId(classList[0].id);
                          }
                        }}
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.8125rem' }}>
                        Sertakan Rombel (Kelas Target)
                      </Typography>
                    }
                  />

                  {includeRombel && (
                    <Box sx={{ minWidth: { xs: '100%', sm: 260 } }}>
                      <FormControl size="small" fullWidth>
                        <InputLabel id="select-rombel-template-label">Pilih Rombel Target</InputLabel>
                        <Select
                          labelId="select-rombel-template-label"
                          id="select-rombel-template"
                          value={selectedRombelId}
                          label="Pilih Rombel Target"
                          onChange={(e) => setSelectedRombelId(e.target.value)}
                          sx={{ fontSize: '0.8125rem', borderRadius: '8px', bgcolor: 'background.paper' }}
                        >
                          {classList.length === 0 ? (
                            <MenuItem disabled value="" sx={{ fontSize: '0.8125rem' }}>
                              Tidak ada kelas tersedia
                            </MenuItem>
                          ) : (
                            classList.map((c) => (
                              <MenuItem key={c.id} value={c.id} sx={{ fontSize: '0.8125rem' }}>
                                {c.name} {c.level ? `(Tingkat ${c.level})` : ''}
                              </MenuItem>
                            ))
                          )}
                        </Select>
                      </FormControl>
                    </Box>
                  )}
                </Stack>

                {includeRombel && selectedClassObj && (
                  <Typography variant="caption" sx={{ color: 'secondary.main', display: 'block', mt: 1, fontWeight: 500 }}>
                    * Template CSV akan otomatis menyertakan kolom <strong>Rombel</strong> dengan contoh data terisi untuk kelas <strong>{selectedClassObj.name}</strong> (Tingkat {selectedClassObj.level || '7'}).
                  </Typography>
                )}
              </Box>
            )}
          </Stack>
        </Paper>

        {/* ================= SECTION 2: FORMAT BERKAS TEMPLATE CSV ================= */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: `${borderRadius}px`,
            bgcolor: 'background.paper',
            border: `1px solid ${theme.palette.grey[200]}`
          }}
        >
          <Stack spacing={1}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Format Berkas Template CSV
              </Typography>
              <Button
                size="small"
                variant="text"
                onClick={() => setShowGuidelines(!showGuidelines)}
                endIcon={showGuidelines ? <IconChevronUp size="14px" /> : <IconChevronDown size="14px" />}
                sx={{ fontSize: '0.75rem', p: 0, color: 'secondary.main', fontWeight: 600 }}
              >
                {showGuidelines ? 'Sembunyikan Petunjuk Format' : 'Lihat Petunjuk Format Kolom'}
              </Button>
            </Stack>

            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
              Pastikan berkas CSV menggunakan pemisah koma (,), teks berkarakter UTF-8, dan baris pertama berisi header kolom berikut:
            </Typography>

            <Collapse in={showGuidelines}>
              <Box
                sx={{
                  mt: 1.5,
                  p: 1.75,
                  bgcolor: 'grey.50',
                  borderRadius: '8px',
                  border: `1px solid ${theme.palette.grey[200]}`
                }}
              >
                <Typography variant="caption" component="div" sx={{ color: 'text.primary', lineHeight: 1.8 }}>
                  {userType === 'student' && (
                    <>
                      • <strong>Nama Lengkap</strong>: Wajib diisi.<br />
                      • <strong>Email</strong>: Wajib diisi, unik, dan format valid (contoh: siswa@sivara.sch.id).<br />
                      • <strong>NIS / Nomor Induk</strong>: Opsional, nomor induk siswa.<br />
                      • <strong>Jenis Kelamin</strong>: Wajib diisi (<code>L</code> untuk Laki-laki, <code>P</code> untuk Perempuan).<br />
                      • <strong>Tingkat Kelas</strong>: Wajib angka (7, 8, atau 9).<br />
                      • <strong>Password</strong>: Opsional, default <code>Sivara2026!</code> jika dikosongkan.<br />
                      • <strong>Rombel</strong>: Opsional / Direkomendasikan. Nama rombel yang terdaftar di sekolah (contoh: <code>{classList[0]?.name || '7-KELASA'}</code>). Siswa akan otomatis didaftarkan ke rombel tersebut.
                    </>
                  )}
                  {userType === 'teacher' && (
                    <>
                      • <strong>Nama Lengkap</strong>: Wajib diisi (beserta gelar jika ada).<br />
                      • <strong>Email</strong>: Wajib diisi dan unik.<br />
                      • <strong>NIP</strong>: Opsional, nomor identitas pegawai.<br />
                      • <strong>Jenis Kelamin</strong>: <code>L</code> (Laki-laki) atau <code>P</code> (Perempuan).<br />
                      • <strong>Mata Pelajaran</strong>: Mapel utama yang diampu.<br />
                      • <strong>Password</strong>: Opsional (default: <code>Sivara2026!</code>).
                    </>
                  )}
                  {userType === 'staff' && (
                    <>
                      • <strong>Nama Lengkap</strong>: Wajib diisi.<br />
                      • <strong>Email</strong>: Wajib diisi dan unik.<br />
                      • <strong>NIP</strong>: Nomor identitas staf.<br />
                      • <strong>Jenis Kelamin</strong>: <code>L</code> (Laki-laki) atau <code>P</code> (Perempuan).<br />
                      • <strong>Unit Kerja</strong>: Contoh: Tata Usaha, Perpustakaan, IT Dapodik.<br />
                      • <strong>Password</strong>: Opsional (default: <code>Sivara2026!</code>).
                    </>
                  )}
                  {userType === 'principal' && (
                    <>
                      • <strong>Nama Lengkap</strong>: Wajib diisi (beserta gelar).<br />
                      • <strong>Email</strong>: Wajib diisi dan unik.<br />
                      • <strong>NIP</strong>: Nomor identitas kepala sekolah.<br />
                      • <strong>Password</strong>: Opsional (default: <code>Sivara2026!</code>).
                    </>
                  )}
                </Typography>
              </Box>
            </Collapse>
          </Stack>
        </Paper>

        {/* ================= SECTION 3: UPLOAD DROPZONE ================= */}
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

        {/* ================= SECTION 4: PREVIEW TABLE & VALIDATION ================= */}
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
                    <TableCell sx={{ fontWeight: 600, width: 50 }}>No</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Nama Lengkap</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 600 }} align="center">L/P</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {userType === 'student' ? 'Tingkat' : userType === 'teacher' ? 'Mapel' : 'Unit Kerja'}
                    </TableCell>
                    {userType === 'student' && (
                      <TableCell sx={{ fontWeight: 600 }}>Rombel</TableCell>
                    )}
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
                      <TableCell align="center">
                        {row.gender ? (
                          <Chip
                            label={row.gender === 'P' ? 'Perempuan (P)' : 'Laki-laki (L)'}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              bgcolor: row.gender === 'P' ? '#fce4ec' : 'primary.light',
                              color: row.gender === 'P' ? '#c2185b' : 'primary.dark'
                            }}
                          />
                        ) : (
                          <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 600, fontSize: '0.72rem' }}>
                            Wajib Diisi
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8125rem' }}>
                        {userType === 'student'
                          ? `Kelas ${row.grade}`
                          : userType === 'teacher'
                            ? row.specialization
                            : row.department}
                      </TableCell>
                      {userType === 'student' && (
                        <TableCell sx={{ fontSize: '0.8125rem' }}>
                          {row.classId ? (
                            <Chip
                              label={row.rombelName}
                              size="small"
                              sx={{
                                bgcolor: 'secondary.lighter',
                                color: 'secondary.dark',
                                fontWeight: 600,
                                fontSize: '0.75rem',
                                height: 22
                              }}
                            />
                          ) : row.rombelRaw ? (
                            <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 600 }}>
                              {row.rombelRaw} (Tidak Terdaftar)
                            </Typography>
                          ) : (
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                              Belum Ditentukan
                            </Typography>
                          )}
                        </TableCell>
                      )}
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

        {/* ================= SECTION 5: SUBMISSION RESULTS ALERT ================= */}
        {resultSummary && (
          <Alert
            severity={resultSummary.failed === 0 ? 'success' : resultSummary.success > 0 ? 'warning' : 'error'}
            icon={resultSummary.failed === 0 ? <IconCircleCheck size="20px" /> : <IconAlertCircle size="20px" />}
            sx={{ borderRadius: `${borderRadius}px` }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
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

        {/* ================= SECTION 6: FOOTER ACTIONS ================= */}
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
  userType: PropTypes.oneOf(['student', 'teacher', 'staff', 'principal']),
  classes: PropTypes.array,
  onSuccess: PropTypes.func
};
