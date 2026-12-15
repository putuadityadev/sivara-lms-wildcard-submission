import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';

// project imports
import useConfig from 'hooks/useConfig';

// ==============================|| AUTHENTICATION CARD WRAPPER ||============================== //

export default function AuthCardWrapper({ children, ...other }) {
  const {
    state: { borderRadius }
  } = useConfig();

  return (
    <Card
      elevation={0}
      sx={{
        maxWidth: { xs: 400, sm: 460 },
        width: '100%',
        margin: 'auto',
        borderRadius: `${borderRadius || 16}px`,
        border: '1px solid',
        borderColor: 'grey.200',
        bgcolor: 'background.paper',
        boxShadow: '0 10px 30px rgba(103, 58, 183, 0.08)',
        overflow: 'hidden'
      }}
      {...other}
    >
      <Box sx={{ p: { xs: 3, sm: 4.5 } }}>{children}</Box>
    </Card>
  );
}

AuthCardWrapper.propTypes = {
  children: PropTypes.node
};
