import PropTypes from 'prop-types';

// material-ui
import FormControl from '@mui/material/FormControl';

// ==============================|| CUSTOM FORM CONTROL ||============================== //

export default function CustomFormControl({ children, ...others }) {
  return <FormControl {...others}>{children}</FormControl>;
}

CustomFormControl.propTypes = {
  children: PropTypes.node
};
