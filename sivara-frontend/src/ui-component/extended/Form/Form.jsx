import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import FormHelperText from '@mui/material/FormHelperText';
import InputAdornment from '@mui/material/InputAdornment';

// assets & icons
import { IconUpload, IconTrash, IconFile, IconCheck } from '@tabler/icons-react';

// project imports
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

// ==============================|| SIVARA UNIFIED FORM COMPONENT SUITE ||============================== //

/**
 * 1. <Form>: Main form container with standardized spacing and submit handling
 */
export function Form({ children, onSubmit, spacing = 2.5, sx = {}, ...others }) {
  const handleSubmit = (e) => {
    if (onSubmit) {
      e.preventDefault();
      onSubmit(e);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ width: '100%', ...sx }} {...others}>
      <Stack spacing={spacing}>{children}</Stack>
    </Box>
  );
}

Form.propTypes = {
  children: PropTypes.node,
  onSubmit: PropTypes.func,
  spacing: PropTypes.oneOfType([PropTypes.number, PropTypes.object]),
  sx: PropTypes.object
};

/**
 * 2. <FormRow>: Responsive horizontal stack for multi-column balanced fields
 */
export function FormRow({
  children,
  spacing = 2,
  direction = { xs: 'column', sm: 'row' },
  alignItems = 'flex-start',
  sx = {},
  ...others
}) {
  return (
    <Stack
      direction={direction}
      spacing={spacing}
      alignItems={alignItems}
      sx={{ width: '100%', '& > *': { flex: 1, width: '100%' }, ...sx }}
      {...others}
    >
      {children}
    </Stack>
  );
}

FormRow.propTypes = {
  children: PropTypes.node,
  spacing: PropTypes.oneOfType([PropTypes.number, PropTypes.object]),
  direction: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  alignItems: PropTypes.string,
  sx: PropTypes.object
};

/**
 * 3. <FormField>: Standardized input field adhering strictly to Sivara LMS Design System
 */
export function FormField({
  label,
  placeholder,
  value,
  onChange,
  error = false,
  helperText = '',
  required = false,
  type = 'text',
  multiline = false,
  rows = 3,
  select = false,
  options = [],
  children,
  startAdornment,
  endAdornment,
  disabled = false,
  fullWidth = true,
  size = 'medium',
  name,
  id,
  InputProps = {},
  sx = {},
  ...others
}) {
  const theme = useTheme();

  const isSelect = Boolean(select || type === 'select');
  const isMultiline = Boolean(multiline || type === 'textarea');
  const resolvedType = type === 'select' || type === 'textarea' ? undefined : type;

  // Combine adornments
  const combinedInputProps = {
    ...InputProps,
    ...(startAdornment ? { startAdornment: <InputAdornment position="start">{startAdornment}</InputAdornment> } : {}),
    ...(endAdornment ? { endAdornment: <InputAdornment position="end">{endAdornment}</InputAdornment> } : {}),
    sx: {
      borderRadius: '8px',
      ...(InputProps.sx || {})
    }
  };

  return (
    <TextField
      label={label}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      error={Boolean(error)}
      helperText={helperText}
      required={required}
      type={resolvedType}
      multiline={isMultiline}
      rows={rows}
      select={isSelect}
      disabled={disabled}
      fullWidth={fullWidth}
      size={size}
      name={name}
      id={id}
      InputProps={combinedInputProps}
      InputLabelProps={{
        ...(resolvedType === 'date' || resolvedType === 'time' ? { shrink: true } : {}),
        ...(required ? { required: true } : {})
      }}
      sx={{
        '& .MuiOutlinedInput-root': {
          fontFamily: 'Poppins, sans-serif'
        },
        '& .MuiFormHelperText-root': {
          fontFamily: 'Poppins, sans-serif',
          mt: 0.5,
          fontSize: '0.72rem',
          lineHeight: 1.3
        },
        ...sx
      }}
      {...others}
    >
      {isSelect && options && options.length > 0
        ? options.map((opt) => {
            const optVal = typeof opt === 'object' ? opt.value : opt;
            const optLabel = typeof opt === 'object' ? opt.label : opt;
            return (
              <MenuItem key={optVal} value={optVal}>
                {optLabel}
              </MenuItem>
            );
          })
        : children}
    </TextField>
  );
}

FormField.propTypes = {
  label: PropTypes.node,
  placeholder: PropTypes.string,
  value: PropTypes.any,
  onChange: PropTypes.func,
  error: PropTypes.oneOfType([PropTypes.bool, PropTypes.string]),
  helperText: PropTypes.node,
  required: PropTypes.bool,
  type: PropTypes.string,
  multiline: PropTypes.bool,
  rows: PropTypes.number,
  select: PropTypes.bool,
  options: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.number,
      PropTypes.shape({
        value: PropTypes.any.isRequired,
        label: PropTypes.node.isRequired
      })
    ])
  ),
  children: PropTypes.node,
  startAdornment: PropTypes.node,
  endAdornment: PropTypes.node,
  disabled: PropTypes.bool,
  fullWidth: PropTypes.bool,
  size: PropTypes.string,
  name: PropTypes.string,
  id: PropTypes.string,
  InputProps: PropTypes.object,
  sx: PropTypes.object
};

/**
 * 4. <FormFileUpload>: Standardized file upload dropzone and preview card
 */
export function FormFileUpload({
  label = 'Lampiran Berkas / Dokumen (Opsional)',
  file = null,
  onFileChange,
  onRemove,
  onSimulateSample,
  accept = '.pdf,.doc,.docx,.ppt,.pptx,image/*',
  maxSizeText = 'Maksimal ukuran 10 MB (PDF, DOCX, PPT, Gambar)',
  title = 'Klik untuk memilih berkas dari perangkat',
  sampleButtonText = '(Gunakan Berkas Sampel)',
  error = null,
  id = 'form-file-upload-input',
  sx = {}
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  return (
    <Box sx={{ width: '100%', ...sx }}>
      {label && (
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 600,
            color: 'grey.800',
            mb: 1,
            display: 'block'
          }}
        >
          {label}
        </Typography>
      )}

      {file ? (
        <Box
          sx={{
            p: 1.75,
            bgcolor: 'grey.50',
            border: `1px solid ${theme.palette.grey[300]}`,
            borderRadius: `${borderRadius || 8}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '8px',
                bgcolor: 'primary.light',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <IconFile size="20px" />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', noWrap: true }}>
                {file.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Ukuran: {file.size || '1.5 MB'}
              </Typography>
            </Box>
          </Stack>

          {onRemove && (
            <IconButton size="small" color="error" onClick={onRemove} sx={{ p: 0.75 }}>
              <IconTrash size="18px" />
            </IconButton>
          )}
        </Box>
      ) : (
        <Box
          sx={{
            p: 2.5,
            border: `1.5px dashed ${error ? theme.palette.error.main : theme.palette.grey[300]}`,
            borderRadius: `${borderRadius || 8}px`,
            bgcolor: error ? '#fff5f5' : 'grey.50',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'primary.light'
            }
          }}
        >
          <input
            type="file"
            id={id}
            style={{ display: 'none' }}
            onChange={onFileChange}
            accept={accept}
          />
          <label htmlFor={id} style={{ cursor: 'pointer', display: 'block', width: '100%' }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                bgcolor: 'background.paper',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 1,
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
              }}
            >
              <IconUpload size="22px" />
            </Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
              {title}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
              {maxSizeText}
            </Typography>
          </label>

          {onSimulateSample && (
            <Button
              size="small"
              variant="text"
              onClick={onSimulateSample}
              sx={{ mt: 1, fontSize: '0.75rem', textTransform: 'none', color: 'text.secondary' }}
            >
              {sampleButtonText}
            </Button>
          )}
        </Box>
      )}

      {error && (
        <FormHelperText error sx={{ mt: 0.5, mx: 1.5 }}>
          {error}
        </FormHelperText>
      )}
    </Box>
  );
}

FormFileUpload.propTypes = {
  label: PropTypes.node,
  file: PropTypes.object,
  onFileChange: PropTypes.func,
  onRemove: PropTypes.func,
  onSimulateSample: PropTypes.func,
  accept: PropTypes.string,
  maxSizeText: PropTypes.string,
  title: PropTypes.string,
  sampleButtonText: PropTypes.string,
  error: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]),
  id: PropTypes.string,
  sx: PropTypes.object
};

/**
 * 5. <FormActions>: Standardized modal & form footer action buttons with AnimateButton
 */
export function FormActions({
  onCancel,
  onSubmit,
  cancelLabel = 'Batal',
  submitLabel = 'Simpan',
  cancelVariant = 'outlined',
  submitVariant = 'contained',
  submitColor = 'primary',
  cancelColor = 'inherit',
  loading = false,
  loadingLabel = 'Menyimpan...',
  disabled = false,
  submitIcon = null,
  cancelIcon = null,
  children,
  sx = {}
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mt: 3,
        pt: 2,
        borderTop: 1,
        borderColor: 'divider',
        ...sx
      }}
    >
      {children || (
        <>
          {onCancel ? (
            <Button
              variant={cancelVariant}
              color={cancelColor}
              onClick={onCancel}
              disabled={loading}
              startIcon={cancelIcon}
              sx={{ fontWeight: 600, px: 2.5 }}
            >
              {cancelLabel}
            </Button>
          ) : (
            <Box />
          )}

          <AnimateButton>
            <Button
              type={onSubmit ? 'button' : 'submit'}
              variant={submitVariant}
              color={submitColor}
              onClick={onSubmit}
              disabled={disabled || loading}
              startIcon={loading ? <CircularProgress size="16px" color="inherit" /> : submitIcon}
              sx={{ fontWeight: 600, px: 3 }}
            >
              {loading ? loadingLabel : submitLabel}
            </Button>
          </AnimateButton>
        </>
      )}
    </Box>
  );
}

FormActions.propTypes = {
  onCancel: PropTypes.func,
  onSubmit: PropTypes.func,
  cancelLabel: PropTypes.string,
  submitLabel: PropTypes.string,
  cancelVariant: PropTypes.string,
  submitVariant: PropTypes.string,
  submitColor: PropTypes.string,
  cancelColor: PropTypes.string,
  loading: PropTypes.bool,
  loadingLabel: PropTypes.string,
  disabled: PropTypes.bool,
  submitIcon: PropTypes.node,
  cancelIcon: PropTypes.node,
  children: PropTypes.node,
  sx: PropTypes.object
};

/**
 * 6. <FormSectionTitle>: Section header for grouping related form fields
 */
export function FormSectionTitle({ title, subtitle, icon, action, sx = {} }) {
  return (
    <Box sx={{ mb: 1, ...sx }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Stack direction="row" spacing={1} alignItems="center">
          {icon && <Box sx={{ color: 'primary.main', display: 'flex', alignItems: 'center' }}>{icon}</Box>}
          <Typography variant="h4" sx={{ fontWeight: 700, color: 'grey.900' }}>
            {title}
          </Typography>
        </Stack>
        {action}
      </Stack>
      {subtitle && (
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}

FormSectionTitle.propTypes = {
  title: PropTypes.node.isRequired,
  subtitle: PropTypes.node,
  icon: PropTypes.node,
  action: PropTypes.node,
  sx: PropTypes.object
};

export default Form;
