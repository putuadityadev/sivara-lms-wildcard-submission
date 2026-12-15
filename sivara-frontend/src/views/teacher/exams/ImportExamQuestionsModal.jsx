// ==============================|| IMPORT EXAM QUESTIONS MODAL (CSV BEST PRACTICE) ||============================== //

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
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Collapse from '@mui/material/Collapse';

// assets & icons
import {
  IconDownload,
  IconFileUpload,
  IconFileSpreadsheet,
  IconCheck,
  IconTrash,
  IconListDetails,
  IconWriting,
  IconCircleCheck,
  IconChevronDown,
  IconChevronUp
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import useConfig from 'hooks/useConfig';

// Standard CSV Template with UTF-8 BOM for full Excel & Google Sheets compatibility
const CSV_TEMPLATE_CONTENT =
`\uFEFFNomor,Tipe Soal,Pertanyaan,Pilihan A,Pilihan B,Pilihan C,Pilihan D,Kunci Jawaban,Poin
1,Pilihan Ganda,"Manakah cabang olahraga atletik yang termasuk nomor lari jarak pendek?","Lari 100 meter","Lari Maraton","Lari 5000 meter","Jalan Cepat",A,10
2,Pilihan Ganda,"Organ tubuh manusia yang berfungsi utama memompa darah ke seluruh tubuh adalah?","Paru-paru","Hati","Jantung","Ginjal",C,10
3,Pilihan Ganda,"Berapa jumlah pemain dalam satu tim bola voli di lapangan saat pertandingan resmi?","4 orang","5 orang","6 orang","11 orang",C,10
4,Esai,"Jelaskan 3 teknik dasar dalam permainan bola basket beserta fungsi gerakannya!","","","","",Rubrik: 1. Dribbling (menggiring bola), 2. Passing (mengoper bola), 3. Shooting (menembak bola ke ring).,20
`;

/**
 * Robust CSV Line Parser compliant with RFC 4180 (handles quotes, commas, newlines)
 * @param {string} text 
 * @returns {Array<string[]>}
 */
function parseCSVToRows(text) {
  const p = [];
  let row = [''];
  let inQuotes = false;

  // Strip UTF-8 BOM if present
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
      p.push(row);
      row = [''];
    } else {
      row[row.length - 1] += c;
    }
  }
  if (row.length > 1 || (row.length === 1 && row[0].trim() !== '')) {
    p.push(row);
  }
  return p;
}

export default function ImportExamQuestionsModal({
  open,
  onClose,
  onImport,
  existingQuestionsCount = 0
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [parsedQuestions, setParsedQuestions] = useState([]);
  const [parseError, setParseError] = useState(null);
  const [importMode, setImportMode] = useState('append'); // 'append' or 'replace'
  const [isDragging, setIsDragging] = useState(false);
  const [showFormatGuide, setShowFormatGuide] = useState(false);

  // Trigger Download CSV Template
  const handleDownloadTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE_CONTENT], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Template_Soal_Ujian_Sivara.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Process selected file
  const handleFileProcess = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv') && !file.name.toLowerCase().endsWith('.txt')) {
      setParseError('Format berkas harus berupa file CSV (.csv). Silakan gunakan template resmi Sivara.');
      return;
    }

    setParseError(null);
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const rows = parseCSVToRows(content).filter((r) => r.some((cell) => cell.trim() !== ''));

        if (rows.length < 2) {
          throw new Error('Berkas CSV kosong atau tidak memiliki baris data soal.');
        }

        // Header Detection & Dynamic Column Mapping using exact/strict regexes
        const rawHeaders = rows[0];
        const cleanHeaders = rawHeaders.map((h) =>
          h.trim().toLowerCase().replace(/[\s_-]+/g, ' ')
        );

        const findIdx = (regexes, fallback) => {
          for (const re of regexes) {
            const idx = cleanHeaders.findIndex((h) => re.test(h));
            if (idx !== -1) return idx;
          }
          return fallback;
        };

        const typeCol = findIdx([/^(tipe|jenis|type)(\s+soal)?$/i, /^tipe$/i], 1);
        const textCol = findIdx([/^(pertanyaan|soal|butir\s+soal|isi\s+soal|question|text)$/i], 2);
        const optACol = findIdx([/^(pilihan|opsi|jawaban)\s*a$/i, /^opsi\s*a$/i, /^a$/i], 3);
        const optBCol = findIdx([/^(pilihan|opsi|jawaban)\s*b$/i, /^opsi\s*b$/i, /^b$/i], 4);
        const optCCol = findIdx([/^(pilihan|opsi|jawaban)\s*c$/i, /^opsi\s*c$/i, /^c$/i], 5);
        const optDCol = findIdx([/^(pilihan|opsi|jawaban)\s*d$/i, /^opsi\s*d$/i, /^d$/i], 6);
        const optECol = findIdx([/^(pilihan|opsi|jawaban)\s*e$/i, /^opsi\s*e$/i, /^e$/i], -1);
        const imageCol = findIdx([/^(gambar|image|foto|url\s*gambar|image\s*url|link\s*gambar)$/i], -1);
        const keyCol  = findIdx([/^(kunci|kunci\s+jawaban|jawaban\s+benar|key|correct(\s+answer)?)$/i], 7);
        const pointCol = findIdx([/^(bobot|poin|point|nilai|skor|score|weight)(\s+nilai)?$/i], 8);

        const dataRows = rows.slice(1);
        const mappedList = [];

        dataRows.forEach((cols, idx) => {
          const rawQuestionText = (cols[textCol] || cols[2] || cols[1] || '').trim();
          if (!rawQuestionText) return; // skip empty rows

          // Extract image from column or embedded markdown
          let explicitImageUrl = imageCol !== -1 && cols[imageCol] ? cols[imageCol].trim() : null;
          let questionText = rawQuestionText;

          const mdMatch = rawQuestionText.match(/!\[(.*?)\]\((.*?)\)/);
          if (mdMatch) {
            if (!explicitImageUrl) explicitImageUrl = mdMatch[2];
            questionText = rawQuestionText.replace(mdMatch[0], '').trim();
          }

          const rawType = (cols[typeCol] || cols[1] || '').toLowerCase();
          const isEssay = rawType.includes('esai') || rawType.includes('essay') || rawType.includes('uraian');

          const optA = (optACol !== -1 && cols[optACol] !== undefined ? cols[optACol] : cols[3] || '').trim();
          const optB = (optBCol !== -1 && cols[optBCol] !== undefined ? cols[optBCol] : cols[4] || '').trim();
          const optC = (optCCol !== -1 && cols[optCCol] !== undefined ? cols[optCCol] : cols[5] || '').trim();
          const optD = (optDCol !== -1 && cols[optDCol] !== undefined ? cols[optDCol] : cols[6] || '').trim();
          const optE = (optECol !== -1 && cols[optECol] !== undefined ? cols[optECol] : '').trim();

          const rawKey = (cols[keyCol] || cols[7] || '').trim();
          const rawPoints = (cols[pointCol] || cols[8] || '').trim();

          const points = Number(rawPoints) || (isEssay ? 20 : 10);

          let correctAnswerIdx = 0;
          const keyUpper = rawKey.toUpperCase().trim();
          if (keyUpper.startsWith('A') || keyUpper === '1') correctAnswerIdx = 0;
          else if (keyUpper.startsWith('B') || keyUpper === '2') correctAnswerIdx = 1;
          else if (keyUpper.startsWith('C') || keyUpper === '3') correctAnswerIdx = 2;
          else if (keyUpper.startsWith('D') || keyUpper === '4') correctAnswerIdx = 3;
          else if (keyUpper.startsWith('E') || keyUpper === '5') correctAnswerIdx = 4;

          const baseOptions = optE ? [optA, optB, optC, optD, optE] : [optA, optB, optC, optD];
          const options = isEssay
            ? []
            : baseOptions.map((o, oIdx) => o || `Pilihan ${String.fromCharCode(65 + oIdx)}`);

          const isValidMC = !isEssay && options.every((o) => o && o.trim() !== '');
          const isValidEssay = isEssay && Boolean(questionText);

          mappedList.push({
            id: 'imp_' + Date.now() + '_' + idx,
            number: idx + 1,
            type: isEssay ? 'essay' : 'multiple_choice',
            text: questionText,
            image_url: explicitImageUrl || null,
            options,
            correctAnswer: correctAnswerIdx,
            rubric: isEssay ? rawKey : '',
            points,
            isValid: isEssay ? isValidEssay : isValidMC
          });
        });

        if (mappedList.length === 0) {
          throw new Error('Tidak ditemukan butir pertanyaan yang valid pada berkas CSV.');
        }

        setParsedQuestions(mappedList);
      } catch (err) {
        console.error('CSV parse error:', err);
        setParseError(err.message || 'Gagal memproses berkas CSV. Periksa format berkas Anda.');
        setParsedQuestions([]);
      }
    };

    reader.onerror = () => {
      setParseError('Gagal membaca berkas.');
    };

    reader.readAsText(file, 'UTF-8');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setParsedQuestions([]);
    setParseError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleConfirmImport = () => {
    if (parsedQuestions.length === 0) return;
    onImport(parsedQuestions, importMode === 'replace');
    handleReset();
    onClose();
  };

  const mcCount = parsedQuestions.filter((q) => q.type === 'multiple_choice').length;
  const essayCount = parsedQuestions.filter((q) => q.type === 'essay').length;

  return (
    <Modal
      open={open}
      onClose={() => {
        handleReset();
        onClose();
      }}
      title="Import Bank Soal Ujian (Format CSV)"
      subtitle="Unggah lembar butir soal Pilihan Ganda dan Esai secara terstruktur menggunakan template resmi Sivara."
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 0.5, pb: 1 }}>
        {/* 1. Header Banner: Download Template & Quick Guide Toggle */}
        <Card
          elevation={0}
          sx={{
            p: 2.25,
            mb: 2.5,
            borderRadius: `${borderRadius}px`,
            border: `1px solid ${theme.palette.primary.light}`,
            bgcolor: 'rgba(33, 150, 243, 0.04)'
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
          >
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.dark', mb: 0.25 }}>
                Format Resmi Bank Soal Sivara (.CSV)
              </Typography>
              <Typography variant="body2" sx={{ color: 'grey.700' }}>
                Mendukung soal <strong>Pilihan Ganda (PG)</strong> dan <strong>Esai / Uraian</strong> dengan pemetaan kolom otomatis.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Button
                variant="outlined"
                color="primary"
                size="small"
                startIcon={showFormatGuide ? <IconChevronUp size="16px" /> : <IconChevronDown size="16px" />}
                onClick={() => setShowFormatGuide(!showFormatGuide)}
                sx={{ fontWeight: 600, borderRadius: '8px', fontSize: '0.8rem' }}
              >
                {showFormatGuide ? 'Tutup Panduan' : 'Lihat Panduan'}
              </Button>
              <Button
                variant="contained"
                color="primary"
                size="small"
                startIcon={<IconDownload size="16px" />}
                onClick={handleDownloadTemplate}
                sx={{ fontWeight: 700, whiteSpace: 'nowrap', borderRadius: '8px', boxShadow: '0 2px 8px rgba(33,150,243,0.3)' }}
              >
                Unduh Template CSV
              </Button>
            </Stack>
          </Stack>

          {/* Collapsible Format Guide */}
          <Collapse in={showFormatGuide}>
            <Box sx={{ mt: 2, pt: 2, borderTop: `1px dashed ${theme.palette.primary.light}` }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: 'primary.dark' }}>
                Aturan Pengisian Kolom Berkas CSV:
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: '8px' }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <IconListDetails size="18px" color={theme.palette.primary.main} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                      1. Soal Pilihan Ganda (PG)
                    </Typography>
                  </Stack>
                  <Typography variant="caption" sx={{ color: 'grey.700', display: 'block', lineHeight: 1.6 }}>
                    • <strong>Tipe Soal:</strong> Isikan <code>Pilihan Ganda</code> atau <code>PG</code><br />
                    • <strong>Pilihan A, B, C, D:</strong> Wajib diisi masing-masing opsi jawaban.<br />
                    • <strong>Kunci Jawaban:</strong> Cukup isi huruf opsi benar: <code>A</code>, <code>B</code>, <code>C</code>, atau <code>D</code>.<br />
                    • <strong>Poin:</strong> Bobot angka, contoh: <code>10</code>.
                  </Typography>
                </Paper>

                <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: '8px' }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <IconWriting size="18px" color={theme.palette.secondary.main} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                      2. Soal Esai / Uraian
                    </Typography>
                  </Stack>
                  <Typography variant="caption" sx={{ color: 'grey.700', display: 'block', lineHeight: 1.6 }}>
                    • <strong>Tipe Soal:</strong> Isikan <code>Esai</code> atau <code>Uraian</code><br />
                    • <strong>Pilihan A, B, C, D:</strong> Kosongkan (biarkan tanpa teks).<br />
                    • <strong>Kunci Jawaban:</strong> Isi dengan rubrik / kata kunci acuan koreksi guru.<br />
                    • <strong>Poin:</strong> Bobot angka, contoh: <code>20</code>.
                  </Typography>
                </Paper>
              </Box>
            </Box>
          </Collapse>
        </Card>

        {parseError && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
            {parseError}
          </Alert>
        )}

        {/* 2. File Upload Dropzone */}
        {parsedQuestions.length === 0 ? (
          <Box
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            sx={{
              p: { xs: 3.5, sm: 5 },
              textAlign: 'center',
              border: '2px dashed',
              borderColor: isDragging ? 'primary.main' : 'grey.300',
              borderRadius: `${borderRadius}px`,
              bgcolor: isDragging ? 'primary.light' : 'grey.50',
              cursor: 'pointer',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'rgba(33, 150, 243, 0.02)'
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileProcess(e.target.files[0]);
                }
              }}
            />
            <IconFileUpload size="44px" color={theme.palette.primary.main} style={{ marginBottom: '10px' }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.75 }}>
              Pilih Berkas CSV Bank Soal
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.600', maxWidth: 460, mx: 'auto', mb: 2.5 }}>
              Klik untuk memilih berkas dari komputer Anda, atau seret & jatuhkan file (.csv) ke dalam area ini.
            </Typography>
            <Button
              variant="outlined"
              color="primary"
              size="medium"
              sx={{ fontWeight: 600, borderRadius: '8px', pointerEvents: 'none' }}
            >
              Pilih Berkas CSV
            </Button>
          </Box>
        ) : (
          /* 3. Preview Parsed Questions */
          <Box>
            {/* Header info & clear file */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1.5}
              sx={{ mb: 2 }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <IconFileSpreadsheet size="28px" color={theme.palette.success.main} />
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                    {selectedFile?.name}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.25 }}>
                    <Chip
                      label={`${parsedQuestions.length} Total Soal`}
                      size="small"
                      sx={{ fontWeight: 700, fontSize: '0.7rem', height: 20, bgcolor: 'grey.200' }}
                    />
                    <Chip
                      label={`${mcCount} Pilihan Ganda`}
                      size="small"
                      sx={{ fontWeight: 700, fontSize: '0.7rem', height: 20, bgcolor: 'primary.light', color: 'primary.main' }}
                    />
                    <Chip
                      label={`${essayCount} Esai`}
                      size="small"
                      sx={{ fontWeight: 700, fontSize: '0.7rem', height: 20, bgcolor: 'secondary.light', color: 'secondary.main' }}
                    />
                  </Stack>
                </Box>
              </Stack>
              <Button
                variant="outlined"
                color="error"
                size="small"
                startIcon={<IconTrash size="15px" />}
                onClick={handleReset}
                sx={{ borderRadius: '8px', fontSize: '0.75rem', fontWeight: 600 }}
              >
                Ganti Berkas
              </Button>
            </Stack>

            {/* Import Mode Selector if existing questions exist */}
            {existingQuestionsCount > 0 && (
              <Card
                elevation={0}
                sx={{
                  p: 1.75,
                  mb: 2,
                  borderRadius: '8px',
                  border: `1px solid ${theme.palette.grey[200]}`,
                  bgcolor: 'grey.50'
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.700', display: 'block', mb: 0.5 }}>
                  Form ujian saat ini sudah memiliki {existingQuestionsCount} butir soal. Tentukan opsi penambahan:
                </Typography>
                <RadioGroup row value={importMode} onChange={(e) => setImportMode(e.target.value)}>
                  <FormControlLabel
                    value="append"
                    control={<Radio size="small" color="primary" />}
                    label={
                      <Typography variant="body2" sx={{ fontWeight: importMode === 'append' ? 600 : 400 }}>
                        Tambahkan ke soal yang ada (+{parsedQuestions.length} soal)
                      </Typography>
                    }
                  />
                  <FormControlLabel
                    value="replace"
                    control={<Radio size="small" color="error" />}
                    label={
                      <Typography variant="body2" sx={{ fontWeight: importMode === 'replace' ? 600 : 400 }}>
                        Ganti semua soal yang lama (Timpa seluruh butir soal)
                      </Typography>
                    }
                  />
                </RadioGroup>
              </Card>
            )}

            {/* Preview Table with rich badges */}
            <TableContainer
              component={Paper}
              sx={{
                maxHeight: 300,
                borderRadius: '8px',
                border: `1px solid ${theme.palette.grey[200]}`,
                boxShadow: 'none',
                mb: 2
              }}
            >
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, width: '6%', bgcolor: 'grey.100' }}>No</TableCell>
                    <TableCell sx={{ fontWeight: 700, width: '18%', bgcolor: 'grey.100' }}>Tipe Soal</TableCell>
                    <TableCell sx={{ fontWeight: 700, width: '44%', bgcolor: 'grey.100' }}>Isi Pertanyaan & Opsi</TableCell>
                    <TableCell sx={{ fontWeight: 700, width: '18%', bgcolor: 'grey.100' }}>Kunci Jawaban</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, width: '14%', bgcolor: 'grey.100' }}>Bobot</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {parsedQuestions.map((q, idx) => {
                    const isEssay = q.type === 'essay';
                    const correctLetter = String.fromCharCode(65 + (q.correctAnswer || 0));

                    return (
                      <TableRow key={q.id || idx} hover>
                        <TableCell sx={{ fontWeight: 700, verticalAlign: 'top', pt: 1.5 }}>{idx + 1}</TableCell>
                        <TableCell sx={{ verticalAlign: 'top', pt: 1.5 }}>
                          <Chip
                            icon={isEssay ? <IconWriting size="13px" /> : <IconListDetails size="13px" />}
                            label={isEssay ? 'Esai / Uraian' : 'Pilihan Ganda'}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              fontSize: '0.7rem',
                              bgcolor: isEssay ? 'secondary.light' : 'primary.light',
                              color: isEssay ? 'secondary.main' : 'primary.main'
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ verticalAlign: 'top', pt: 1.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900', mb: 0.75 }}>
                            {q.text}
                          </Typography>

                          {/* Detail Options preview for PG */}
                          {!isEssay ? (
                            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                              {['A', 'B', 'C', 'D'].map((letter, optIdx) => {
                                const isKey = (q.correctAnswer ?? 0) === optIdx;
                                return (
                                  <Box
                                    key={letter}
                                    sx={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 0.5,
                                      px: 1,
                                      py: 0.25,
                                      borderRadius: '4px',
                                      fontSize: '0.72rem',
                                      bgcolor: isKey ? 'success.light' : 'grey.100',
                                      border: isKey ? `1px solid ${theme.palette.success.main}` : `1px solid ${theme.palette.grey[200]}`,
                                      color: isKey ? 'success.dark' : 'grey.700',
                                      fontWeight: isKey ? 700 : 500
                                    }}
                                  >
                                    <strong>{letter}:</strong> {q.options?.[optIdx] || '-'}
                                    {isKey && <IconCircleCheck size="12px" color={theme.palette.success.main} />}
                                  </Box>
                                );
                              })}
                            </Stack>
                          ) : (
                            <Typography variant="caption" sx={{ color: 'grey.600', fontStyle: 'italic', display: 'block' }}>
                              Soal uraian terbuka siswa.
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell sx={{ verticalAlign: 'top', pt: 1.5 }}>
                          {!isEssay ? (
                            <Chip
                              label={`Kunci: ${correctLetter}`}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                fontSize: '0.72rem',
                                bgcolor: 'success.light',
                                color: 'success.dark'
                              }}
                            />
                          ) : (
                            <Typography variant="caption" sx={{ color: 'grey.700', fontWeight: 600, display: 'block', maxWidth: 160 }}>
                              {q.rubric ? q.rubric.slice(0, 45) + (q.rubric.length > 45 ? '...' : '') : '(Rubrik Guru)'}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, verticalAlign: 'top', pt: 1.5 }}>
                          {q.points} Poin
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* Modal Footer Actions */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 2.5, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
          <Button variant="outlined" color="inherit" onClick={onClose} sx={{ fontWeight: 600, borderRadius: '8px' }}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<IconCheck size="16px" />}
            disabled={parsedQuestions.length === 0}
            onClick={handleConfirmImport}
            sx={{ fontWeight: 700, px: 2.5, borderRadius: '8px' }}
          >
            Terapkan ke Ujian ({parsedQuestions.length} Soal)
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}

ImportExamQuestionsModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onImport: PropTypes.func.isRequired,
  existingQuestionsCount: PropTypes.number
};
