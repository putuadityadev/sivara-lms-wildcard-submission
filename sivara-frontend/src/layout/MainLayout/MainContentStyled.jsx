// material-ui
import { styled } from '@mui/material/styles';

// project imports
import { drawerWidth } from 'store/constant';

// ==============================|| MAIN LAYOUT - STYLED ||============================== //

const MainContentStyled = styled('main', {
  shouldForwardProp: (prop) => prop !== 'open' && prop !== 'borderRadius'
})(({ theme, open, borderRadius }) => ({
  backgroundColor: theme.vars.palette.grey[100],
  minWidth: '1%',
  flexGrow: 1,
  padding: 24,
  marginRight: 24,
  borderRadius: `${borderRadius}px`,
  borderBottomLeftRadius: 0,
  borderBottomRightRadius: 0,
  
  // Desktop defaults (md and up)
  marginTop: 24,
  minHeight: 'calc(100vh - 24px)',

  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: open
      ? theme.transitions.duration.enteringScreen + 200
      : theme.transitions.duration.leavingScreen + 200
  }),

  [theme.breakpoints.up('md')]: {
    marginTop: 24,
    marginLeft: 0,
    width: open ? `calc(100% - ${drawerWidth + 24}px)` : 'calc(100% - 96px)'
  },
  [theme.breakpoints.down('md')]: {
    marginLeft: 16,
    marginRight: 16,
    padding: 16,
    marginTop: 88,
    width: 'calc(100% - 32px)',
    minHeight: 'calc(100vh - 88px)'
  },
  [theme.breakpoints.down('sm')]: {
    marginLeft: 10,
    marginRight: 10,
    padding: 12,
    width: 'calc(100% - 20px)'
  }
}));

export default MainContentStyled;
