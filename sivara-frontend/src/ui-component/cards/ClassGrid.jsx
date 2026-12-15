import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';

// project imports
import useConfig from 'hooks/useConfig';

// illustrations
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
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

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

// ==============================|| CLASS GRID LAYOUT COMPONENT ||============================== //

export default function ClassGrid({
  classes,
  selectedId,
  onSelect,
  actionText = 'Pilih Kelas',
  actionActiveText = 'Kelas Aktif',
  showActiveState = true,
  showCoverImage = false
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(3, 1fr)'
        },
        border: `1px solid ${theme.palette.grey[300]}`,
        borderRadius: `${borderRadius}px`,
        overflow: 'hidden',
        bgcolor: 'background.paper',
        mt: 2,
        mb: 2
      }}
    >
      {classes.map((cls, index) => {
        const hasSchedule = cls.hasScheduleToday;
        const isSelected = showActiveState && cls.id === selectedId;

        // Grid border styles to avoid double borders on responsive sizes
        const isLastInRowMd = (index + 1) % 3 === 0 || index === classes.length - 1;
        const isLastInRowSm = (index + 1) % 2 === 0 || index === classes.length - 1;
        const isLastInColMd = index >= classes.length - (classes.length % 3 || 3);
        const isLastInColSm = index >= classes.length - (classes.length % 2 || 2);

        return (
          <Box
            key={cls.id}
            onClick={() => onSelect(cls)}
            sx={{
              p: 3,
              cursor: 'pointer',
              bgcolor: isSelected ? 'primary.light' : 'transparent',
              borderRight: {
                xs: 'none',
                sm: isLastInRowSm ? 'none' : `1px solid ${theme.palette.grey[300]}`,
                md: isLastInRowMd ? 'none' : `1px solid ${theme.palette.grey[300]}`
              },
              borderBottom: {
                xs: index === classes.length - 1 ? 'none' : `1px solid ${theme.palette.grey[300]}`,
                sm: isLastInColSm ? 'none' : `1px solid ${theme.palette.grey[300]}`,
                md: isLastInColMd ? 'none' : `1px solid ${theme.palette.grey[300]}`
              },
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '210px',
              '&:hover': {
                bgcolor: isSelected ? 'primary.light' : 'grey.50',
                '& .class-title': {
                  color: 'primary.main'
                },
                '& .select-btn': {
                  bgcolor: 'primary.main',
                  color: 'white',
                  borderColor: 'primary.main',
                  boxShadow: '0 4px 12px rgba(103, 58, 183, 0.15)'
                }
              }
            }}
          >
            {showCoverImage && (
              <Box sx={{ mt: -3, mx: -3, mb: 2.5, overflow: 'hidden' }}>
                {getSubjectIllustration(cls.subject)}
              </Box>
            )}
            <Box sx={{ width: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Typography
                  variant="h4"
                  className="class-title"
                  sx={{
                    fontWeight: 700,
                    color: isSelected ? 'primary.main' : 'grey.900',
                    transition: 'color 0.2s ease',
                    pr: 2
                  }}
                >
                  {cls.name}
                </Typography>
                <Chip
                  label={hasSchedule ? 'Ada Jadwal' : 'Libur'}
                  size="small"
                  sx={{
                    bgcolor: hasSchedule ? 'orange.light' : 'grey.100',
                    color: hasSchedule ? 'orange.dark' : 'grey.600',
                    fontWeight: 600,
                    fontSize: '0.675rem',
                    height: '20px'
                  }}
                />
              </Box>
              <Typography
                variant="body1"
                sx={{
                  color: isSelected ? 'primary.dark' : 'grey.700',
                  fontWeight: 600,
                  mb: 0.5
                }}
              >
                {cls.subject}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                {cls.time}
              </Typography>
            </Box>

            {/* Visual selection affordance indicator & button */}
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
              {isSelected ? (
                <Chip
                  icon={<CheckCircleOutlineIcon sx={{ '&&': { color: 'primary.main', fontSize: '1rem' } }} />}
                  label={actionActiveText}
                  size="small"
                  sx={{
                    bgcolor: 'transparent',
                    border: `1px solid ${theme.palette.primary.main}`,
                    color: 'primary.main',
                    fontWeight: 700,
                    pointerEvents: 'none'
                  }}
                />
              ) : (
                <Button
                  className="select-btn"
                  variant="contained"
                  color="primary"
                  size="small"
                  endIcon={<ArrowForwardIcon sx={{ fontSize: '14px !important' }} />}
                  sx={{
                    pointerEvents: 'none',
                    boxShadow: 'none',
                    '&:hover': {
                      boxShadow: 'none'
                    },
                    transition: 'all 0.2s'
                  }}
                >
                  {actionText}
                </Button>
              )}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

ClassGrid.propTypes = {
  classes: PropTypes.array.isRequired,
  selectedId: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
  actionText: PropTypes.string,
  actionActiveText: PropTypes.string,
  showActiveState: PropTypes.bool,
  showCoverImage: PropTypes.bool
};
