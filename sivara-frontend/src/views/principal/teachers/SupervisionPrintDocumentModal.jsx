// ==============================|| SIVARA LMS — SUPERVISION PRINT DOCUMENT MODAL ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

// assets & icons
import { IconPrinter, IconDownload } from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import useConfig from 'hooks/useConfig';
import { getSchoolSettingsApi } from 'api/adminSettings';

export default function SupervisionPrintDocumentModal({
  open,
  onClose,
  supervisionItem = null,
  allSupervisions = []
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [schoolSetting, setSchoolSetting] = useState(null);

  useEffect(() => {
    if (!open) return;
    let isMounted = true;
    getSchoolSettingsApi()
      .then((res) => {
        if (isMounted && res) {
          setSchoolSetting(res?.data || res);
        }
      })
      .catch((err) => console.error('Error fetching school settings for print preview:', err));
    return () => { isMounted = false; };
  }, [open]);

  if (!open) return null;

  const isSingle = Boolean(supervisionItem);

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Pratinjau Dokumen Cetak Supervisi Akademik"
      subtitle={
        isSingle
          ? `Lembar Evaluasi Mandiri: ${supervisionItem.teacherName}`
          : 'Laporan Rekapitulasi Supervisi Akademik Seluruh Dewan Guru'
      }
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1 }}>
        {/* Printable Canvas */}
        <Box
          id="printable-supervision-document"
          sx={{
            p: 3,
            bgcolor: '#ffffff',
            borderRadius: '8px',
            border: `1px solid ${theme.palette.grey[300]}`,
            color: '#121926'
          }}
        >
          {/* Official School Letterhead (Kop Surat) */}
          <Box sx={{ textAlign: 'center', pb: 2, mb: 2, borderBottom: '2px double #121926' }}>
            <Typography variant="h5" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#121926' }}>
              PEMERINTAH {schoolSetting?.city ? schoolSetting.city.toUpperCase() : 'KOTA DENPASAR'} • DINAS PENDIDIKAN
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, textTransform: 'uppercase', color: '#121926' }}>
              {schoolSetting?.schoolName || 'SMP NEGERI 6 DENPASAR'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}>
              {schoolSetting?.address || 'Jl. Pendidikan No. 45'} • {schoolSetting?.city || 'Kota Denpasar'}{schoolSetting?.province ? `, ${schoolSetting.province}` : ''} • Telp: {schoolSetting?.phone || '(0361) 223456'} • NPSN: {schoolSetting?.npsn || '50103456'}
            </Typography>
          </Box>

          <Typography
            variant="h4"
            align="center"
            sx={{
              fontWeight: 700,
              textTransform: 'uppercase',
              fontSize: '1rem',
              color: '#121926',
              mb: 0.5
            }}
          >
            {isSingle
              ? 'LEMBAR LAPORAN SUPERVISI AKADEMIK PEMBELAJARAN'
              : 'REKAPITULASI HASIL SUPERVISI AKADEMIK GURU'}
          </Typography>
          <Typography variant="caption" align="center" sx={{ display: 'block', color: 'text.secondary', mb: 2.5 }}>
            Tahun Ajaran 2026/2027 • Semester Ganjil • Kurikulum Merdeka
          </Typography>

          {isSingle ? (
            /* Single Teacher Detail Document */
            <Box>
              <Table size="small" sx={{ mb: 2, '& td': { py: 0.75, borderBottom: '1px solid #e0e0e0', fontSize: '0.8125rem' } }}>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ width: 180, fontWeight: 700 }}>Nama Guru</TableCell>
                    <TableCell>: {supervisionItem.teacherName}</TableCell>
                    <TableCell sx={{ width: 140, fontWeight: 700 }}>NIP</TableCell>
                    <TableCell>: {supervisionItem.nip}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Mata Pelajaran</TableCell>
                    <TableCell>: {supervisionItem.subject}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Kelas Sasaran</TableCell>
                    <TableCell>: {supervisionItem.className}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Tanggal Supervisi</TableCell>
                    <TableCell>: {supervisionItem.scheduledDate} ({supervisionItem.scheduledTime})</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Predikat Akhir</TableCell>
                    <TableCell>: <strong>{supervisionItem.predicate || 'Belum Dinilai'}</strong> (Skor: {supervisionItem.finalScore != null ? supervisionItem.finalScore : '-'})</TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              {/* Aspect Scores */}
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: '#121926' }}>
                I. Rekapitulasi Skor Penilaian Komponen
              </Typography>
              <TableContainer sx={{ mb: 2, border: '1px solid #e0e0e0' }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>No</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Aspek Evaluasi Supervisi</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>Skor Capaian</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Keterangan / Temuan</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>1</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Telaah Perangkat Ajar (Modul Ajar & ATP)</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>{supervisionItem.planningScore != null ? supervisionItem.planningScore : '-'}</TableCell>
                      <TableCell>{supervisionItem.aspects?.planning?.modulAjar || (supervisionItem.planningScore ? 'Telah ditelaah' : 'Belum dinilai')}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>2</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Observasi Pelaksanaan KBM di Kelas</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>{supervisionItem.observationScore != null ? supervisionItem.observationScore : '-'}</TableCell>
                      <TableCell>{supervisionItem.aspects?.observation?.catatanFaktual ? `${supervisionItem.aspects.observation.catatanFaktual.slice(0, 70)}...` : (supervisionItem.observationScore ? 'Observasi terlaksana' : 'Belum diobservasi')}</TableCell>
                    </TableRow>
                    <TableRow sx={{ bgcolor: '#fafafa' }}>
                      <TableCell colSpan={2} sx={{ fontWeight: 700, textAlign: 'right' }}>
                        Nilai Akhir Rata-Rata:
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        {supervisionItem.finalScore != null ? supervisionItem.finalScore : '-'}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Predikat: {supervisionItem.predicate || 'Belum Ada'}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Tindak lanjut */}
              <Box sx={{ p: 1.5, mb: 2.5, bgcolor: '#fbfbfb', border: '1px solid #e0e0e0', borderRadius: '4px' }}>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.5, color: '#121926' }}>
                  II. Kesepakatan Rencana Tindak Lanjut (RTL) Pembinaan:
                </Typography>
                <Typography variant="body2" sx={{ fontSize: '0.8125rem', lineHeight: 1.5 }}>
                  {supervisionItem.aspects?.feedback?.rencanaTindakLanjut ||
                    'Rencana tindak lanjut belum dirumuskan atau belum diinput oleh supervisor.'}
                </Typography>
              </Box>
            </Box>
          ) : (
            /* All Teachers Recap Document */
            <TableContainer sx={{ mb: 3, border: '1px solid #e0e0e0' }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>No</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Nama Guru / NIP</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Mata Pelajaran</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Rombel</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Nilai</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Predikat</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {allSupervisions.map((item, idx) => (
                    <TableRow key={item.id}>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.78rem' }}>
                          {item.teacherName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {item.nip}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.78rem' }}>{item.subject}</TableCell>
                      <TableCell sx={{ fontSize: '0.78rem' }}>{item.className}</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>
                        {item.finalScore != null ? item.finalScore : '—'}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.78rem' }}>{item.predicate}</TableCell>
                      <TableCell sx={{ fontSize: '0.78rem' }}>
                        {item.status === 'completed'
                          ? 'Selesai'
                          : item.status === 'waiting_feedback'
                          ? 'Tindak Lanjut'
                          : 'Terjadwal'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* Signatures Section */}
          <Box sx={{ mt: 3, pt: 2 }}>
            <Stack direction="row" justifyContent="space-between">
              <Box sx={{ textAlign: 'center', width: 220 }}>
                <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                  Guru yang Disupervisi,
                </Typography>
                <Box sx={{ height: 60 }} />
                <Typography variant="body2" sx={{ fontWeight: 700, textDecoration: 'underline' }}>
                  {isSingle ? supervisionItem.teacherName : 'Dewan Guru Sasaran'}
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                  NIP. {isSingle ? supervisionItem.nip : '—'}
                </Typography>
              </Box>

              <Box sx={{ textAlign: 'center', width: 240 }}>
                <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                  {schoolSetting?.city ? schoolSetting.city.replace('Kota ', '').replace('Kabupaten ', '') : 'Denpasar'}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                  Kepala {schoolSetting?.schoolName || 'SMP Negeri 6 Denpasar'},
                </Typography>
                <Box sx={{ height: 60 }} />
                <Typography variant="body2" sx={{ fontWeight: 700, textDecoration: 'underline' }}>
                  {schoolSetting?.headmasterName || 'Dra. Hj. Sri Wahyuni, M.Pd.'}
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                  NIP. {schoolSetting?.headmasterNip || '19680512 199403 2 001'}
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Box>

        {/* Modal Bottom Actions */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 2.5 }}>
          <Button variant="outlined" onClick={onClose} sx={{ borderRadius: '8px' }}>
            Tutup
          </Button>

          <Button
            variant="contained"
            color="primary"
            startIcon={<IconPrinter size="16px" />}
            onClick={handlePrint}
            sx={{
              borderRadius: '8px',
              minHeight: 40,
              px: 2.5,
              fontWeight: 600,
              boxShadow: 'none'
            }}
          >
            Cetak Sekarang (Print / PDF)
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
}

SupervisionPrintDocumentModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  supervisionItem: PropTypes.object,
  allSupervisions: PropTypes.array
};
