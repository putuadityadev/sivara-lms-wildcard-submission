// ==============================|| SIVARA LMS — ADMIN SETTINGS (IDENTITAS, ALAMAT & MEDIA SEKOLAH) ||============================== //

import { useState, useEffect } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

// assets & icons
import {
  IconUpload,
  IconCircleCheck,
  IconDeviceFloppy,
  IconSchool,
  IconPhoto,
  IconAlertCircle
} from '@tabler/icons-react';

// project imports
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { useSchoolProfile } from 'contexts/SchoolContext';
import {
  getSchoolSettingsApi,
  updateSchoolSettingsApi,
  uploadSchoolMediaApi
} from 'api/adminSettings';

export default function AdminSettings() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();
  const { updateSchoolProfile, refreshSchoolProfile } = useSchoolProfile();

  const [formData, setFormData] = useState({
    npsn: '',
    schoolName: '',
    educationLevel: 'Sekolah Menengah Pertama (SMP)',
    schoolStatus: 'Negeri',
    accreditation: 'A (Unggul)',
    headmasterName: '',
    headmasterNip: '',
    address: '',
    village: '',
    district: '',
    city: '',
    province: '',
    postalCode: '',
    phone: '',
    email: '',
    website: '',
    logoUrl: '',
    backgroundUrl: ''
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  // Toast feedback
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  // Fetch real settings on mount
  useEffect(() => {
    async function loadSettings() {
      setIsLoading(true);
      setFetchError(null);
      try {
        const data = await getSchoolSettingsApi();
        if (data) {
          setFormData((prev) => ({
            ...prev,
            npsn: data.npsn || '',
            schoolName: data.schoolName || '',
            educationLevel: data.educationLevel || prev.educationLevel,
            schoolStatus: data.schoolStatus || prev.schoolStatus,
            accreditation: data.accreditation || prev.accreditation,
            headmasterName: data.headmasterName || '',
            headmasterNip: data.headmasterNip || '',
            address: data.address || '',
            village: data.village || '',
            district: data.district || '',
            city: data.city || '',
            province: data.province || '',
            postalCode: data.postalCode || '',
            phone: data.phone || '',
            email: data.email || '',
            website: data.website || '',
            logoUrl: data.logoUrl || '',
            backgroundUrl: data.backgroundUrl || ''
          }));
        }
      } catch (err) {
        console.error('Error fetching school settings:', err);
        setFetchError(err?.message || 'Gagal memuat profil sekolah dari server.');
      } finally {
        setIsLoading(false);
      }
    }

    loadSettings();
  }, []);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingMedia(true);
    try {
      const res = await uploadSchoolMediaApi(file, 'logo');
      const uploadedUrl = res?.url || (typeof res === 'string' ? res : URL.createObjectURL(file));
      setFormData((prev) => ({ ...prev, logoUrl: uploadedUrl }));
      if (updateSchoolProfile) {
        updateSchoolProfile({ logoUrl: uploadedUrl });
      }
      if (refreshSchoolProfile) {
        refreshSchoolProfile();
      }
      showToast(`Logo resmi ${file.name} berhasil diunggah.`);
    } catch (err) {
      console.error('Logo upload error:', err);
      showToast(err?.message || 'Gagal mengunggah logo sekolah.', 'error');
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleBgUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingMedia(true);
    try {
      const res = await uploadSchoolMediaApi(file, 'background');
      const uploadedUrl = res?.url || (typeof res === 'string' ? res : URL.createObjectURL(file));
      setFormData((prev) => ({ ...prev, backgroundUrl: uploadedUrl }));
      if (updateSchoolProfile) {
        updateSchoolProfile({ backgroundUrl: uploadedUrl });
      }
      if (refreshSchoolProfile) {
        refreshSchoolProfile();
      }
      showToast(`Foto background ${file.name} berhasil diunggah.`);
    } catch (err) {
      console.error('Background upload error:', err);
      showToast(err?.message || 'Gagal mengunggah gambar latar belakang.', 'error');
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        npsn: formData.npsn || undefined,
        schoolName: formData.schoolName || undefined,
        educationLevel: formData.educationLevel || undefined,
        schoolStatus: formData.schoolStatus || undefined,
        accreditation: formData.accreditation || undefined,
        headmasterName: formData.headmasterName || undefined,
        headmasterNip: formData.headmasterNip || undefined,
        address: formData.address || undefined,
        village: formData.village || undefined,
        district: formData.district || undefined,
        city: formData.city || undefined,
        province: formData.province || undefined,
        postalCode: formData.postalCode || undefined,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
        website: formData.website || undefined,
        logoUrl: formData.logoUrl || undefined,
        backgroundUrl: formData.backgroundUrl || undefined
      };

      await updateSchoolSettingsApi(payload);
      if (updateSchoolProfile) {
        updateSchoolProfile(payload);
      }
      if (refreshSchoolProfile) {
        refreshSchoolProfile();
      }
      showToast('Profil, alamat, dan media sekolah berhasil disimpan secara persisten!');
    } catch (err) {
      console.error('Error saving settings:', err);
      showToast(err?.message || 'Gagal menyimpan pengaturan sekolah.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
        <CircularProgress color="secondary" />
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Memuat konfigurasi identitas sekolah...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ pb: 4 }}>
      {/* 1. Page Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1.5}
        sx={{ mb: 3 }}
      >
        <Box>
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
            <Typography variant="h3" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Pengaturan Identitas & Profil Sekolah
            </Typography>
            {formData.npsn && (
              <Chip
                icon={<IconCircleCheck size="13px" />}
                label={`NPSN: ${formData.npsn} • Akreditasi ${formData.accreditation?.split(' ')[0] || '-'}`}
                size="small"
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  bgcolor: 'secondary.light',
                  color: 'secondary.dark',
                  '& .MuiChip-icon': { color: 'inherit' }
                }}
              />
            )}
          </Stack>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
            Pusat konfigurasi data pokok lembaga, alamat korespondensi, logo LMS, dan gambar latar belakang login.
          </Typography>
        </Box>
      </Stack>

      {/* Fetch Error Warning Banner */}
      {fetchError && (
        <Alert
          severity="warning"
          icon={<IconAlertCircle size="18px" />}
          sx={{ mb: 3, borderRadius: '8px' }}
        >
          {fetchError} Data disimpan secara lokal selama koneksi server dipulihkan.
        </Alert>
      )}

      {/* 2. Main Standardized Form Suite */}
      <Form onSubmit={handleSubmit} spacing={3}>
        {/* Section 1: Identitas & Legalitas Sekolah */}
        <Card
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3 },
            borderRadius: `${borderRadius}px`,
            border: '1px solid',
            borderColor: 'grey.200',
            bgcolor: 'background.paper'
          }}
        >
          <Box sx={{ mb: 2.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.05rem' }}>
              Identitas & Legalitas Sekolah
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
              Data pokok lembaga dan informasi penandatangan resmi berkas sekolah.
            </Typography>
          </Box>

          <Stack spacing={2.5}>
            <FormRow spacing={2}>
              <FormField
                label="Nomor Pokok Sekolah Nasional (NPSN)"
                required
                value={formData.npsn}
                onChange={(e) => handleChange('npsn', e.target.value)}
              />
              <FormField
                label="Nama Resmi Sekolah"
                required
                value={formData.schoolName}
                onChange={(e) => handleChange('schoolName', e.target.value)}
              />
            </FormRow>

            <FormRow spacing={2}>
              <FormField
                select
                label="Jenjang Pendidikan"
                required
                value={formData.educationLevel}
                onChange={(e) => handleChange('educationLevel', e.target.value)}
                options={[
                  'Sekolah Menengah Pertama (SMP)',
                  'Madrasah Tsanawiyah (MTs)',
                  'Sekolah Menengah Atas (SMA)',
                  'Sekolah Menengah Kejuruan (SMK)'
                ]}
              />
              <FormField
                select
                label="Status Sekolah"
                required
                value={formData.schoolStatus}
                onChange={(e) => handleChange('schoolStatus', e.target.value)}
                options={['Negeri', 'Swasta']}
              />
              <FormField
                select
                label="Peringkat Akreditasi"
                required
                value={formData.accreditation}
                onChange={(e) => handleChange('accreditation', e.target.value)}
                options={['A (Unggul)', 'B (Baik)', 'C (Cukup)', 'Belum Terakreditasi']}
              />
            </FormRow>

            <FormRow spacing={2}>
              <FormField
                label="Nama Lengkap & Gelar Kepala Sekolah"
                required
                value={formData.headmasterName}
                onChange={(e) => handleChange('headmasterName', e.target.value)}
              />
              <FormField
                label="NIP Kepala Sekolah"
                value={formData.headmasterNip}
                onChange={(e) => handleChange('headmasterNip', e.target.value)}
              />
            </FormRow>
          </Stack>
        </Card>

        {/* Section 2: Alamat & Kontak Operasional */}
        <Card
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3 },
            borderRadius: `${borderRadius}px`,
            border: '1px solid',
            borderColor: 'grey.200',
            bgcolor: 'background.paper'
          }}
        >
          <Box sx={{ mb: 2.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.05rem' }}>
              Alamat & Kontak Operasional
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
              Informasi domisili fisik dan saluran komunikasi resmi sekolah.
            </Typography>
          </Box>

          <Stack spacing={2.5}>
            <FormField
              label="Alamat Jalan / Kompleks Gedung Sekolah"
              required
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
            />

            <FormRow spacing={2}>
              <FormField
                label="Kecamatan"
                value={formData.district}
                onChange={(e) => handleChange('district', e.target.value)}
              />
              <FormField
                label="Kabupaten / Kota"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
              />
              <FormField
                label="Provinsi"
                value={formData.province}
                onChange={(e) => handleChange('province', e.target.value)}
              />
              <FormField
                label="Kode Pos"
                value={formData.postalCode}
                onChange={(e) => handleChange('postalCode', e.target.value)}
              />
            </FormRow>

            <FormRow spacing={2}>
              <FormField
                label="Nomor Telepon Sekolah"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
              />
              <FormField
                label="Email Resmi Tata Usaha"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
              />
              <FormField
                label="Situs Web Resmi (Opsional)"
                value={formData.website}
                onChange={(e) => handleChange('website', e.target.value)}
              />
            </FormRow>
          </Stack>
        </Card>

        {/* Section 3: Branding & Media Sekolah */}
        <Card
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3 },
            borderRadius: `${borderRadius}px`,
            border: '1px solid',
            borderColor: 'grey.200',
            bgcolor: 'background.paper'
          }}
        >
          <Box sx={{ mb: 2.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.05rem' }}>
              Branding & Media Sekolah
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
              Kustomisasi logo aplikasi Sivara LMS serta foto gedung sekolah untuk latar belakang halaman login.
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {/* Logo Sekolah */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  p: 2.5,
                  height: '100%',
                  border: '1px solid',
                  borderColor: theme.palette.grey[200],
                  borderRadius: '10px',
                  bgcolor: 'grey.50',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <Box>
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                    <Avatar
                      src={formData.logoUrl || undefined}
                      sx={{
                        width: 64,
                        height: 64,
                        bgcolor: 'secondary.main',
                        color: '#ffffff',
                        fontWeight: 600,
                        fontSize: '1.3rem',
                        boxShadow: '0 4px 12px rgba(103, 58, 183, 0.2)'
                      }}
                    >
                      <IconSchool size="34px" />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        Logo Resmi Sekolah
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                        Tampil pada bilah navigasi LMS dan kartu login pengguna.
                      </Typography>
                    </Box>
                  </Stack>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2, fontSize: '0.72rem' }}>
                    Format PNG dengan latar transparan disarankan. Maksimal ukuran berkas 5 MB.
                  </Typography>
                </Box>

                <Button
                  variant="outlined"
                  color="secondary"
                  component="label"
                  disabled={isUploadingMedia}
                  startIcon={<IconUpload size="16px" />}
                  sx={{ borderRadius: '8px', alignSelf: 'flex-start' }}
                >
                  {isUploadingMedia ? 'Mengunggah...' : 'Unggah Logo Baru'}
                  <input type="file" hidden accept="image/*" onChange={handleLogoUpload} />
                </Button>
              </Box>
            </Grid>

            {/* Foto Gedung Sekolah (Login Background) */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  p: 2.5,
                  height: '100%',
                  border: '1px solid',
                  borderColor: theme.palette.grey[200],
                  borderRadius: '10px',
                  bgcolor: 'grey.50',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <Box>
                  <Box
                    sx={{
                      height: 90,
                      mb: 2,
                      borderRadius: '8px',
                      overflow: 'hidden',
                      position: 'relative',
                      backgroundImage: `url(${formData.backgroundUrl || '/src/assets/images/auth/school_bg.jpg'})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      border: `1px solid ${theme.palette.grey[300]}`
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        bgcolor: 'rgba(18, 25, 38, 0.4)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff'
                      }}
                    >
                      <Stack direction="row" spacing={0.75} alignItems="center">
                        <IconPhoto size="16px" />
                        <Typography variant="caption" sx={{ color: '#ffffff', fontWeight: 500, fontSize: '0.75rem' }}>
                          Pratinjau Background Login
                        </Typography>
                      </Stack>
                    </Box>
                  </Box>

                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    Foto Gedung / Kampus Sekolah
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25, mb: 2, fontSize: '0.72rem' }}>
                    Digunakan sebagai gambar latar belakang penuh pada layar autentikasi login (`/login`).
                  </Typography>
                </Box>

                <Button
                  variant="outlined"
                  color="secondary"
                  component="label"
                  disabled={isUploadingMedia}
                  startIcon={<IconUpload size="16px" />}
                  sx={{ borderRadius: '8px', alignSelf: 'flex-start' }}
                >
                  {isUploadingMedia ? 'Mengunggah...' : 'Ganti Foto Background'}
                  <input type="file" hidden accept="image/*" onChange={handleBgUpload} />
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Card>

        {/* Section 4: Save Actions */}
        <FormActions align="right">
          <AnimateButton>
            <Button
              type="submit"
              variant="contained"
              color="secondary"
              size="large"
              disabled={isSaving}
              startIcon={<IconDeviceFloppy size="18px" />}
              sx={{
                borderRadius: '8px',
                px: 3.5,
                fontWeight: 600,
                boxShadow: 'none'
              }}
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan Sekolah'}
            </Button>
          </AnimateButton>
        </FormActions>
      </Form>

      {/* Snackbar Toast Feedback */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
