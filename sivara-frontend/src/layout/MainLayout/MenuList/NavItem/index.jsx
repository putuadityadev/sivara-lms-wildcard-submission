import PropTypes from 'prop-types';
import { Activity, useEffect, useRef, useState, useMemo } from 'react';
import { Link, matchPath, useLocation } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Avatar from '@mui/material/Avatar';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// project imports
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';
import useConfig from 'hooks/useConfig';

// assets
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

export default function NavItem({ item, level, isParents = false, setSelectedID }) {
  const theme = useTheme();
  const downMD = useMediaQuery(theme.breakpoints.down('md'));
  const ref = useRef(null);

  const { pathname } = useLocation();
  const {
    state: { borderRadius }
  } = useConfig();

  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  const isSelected = useMemo(() => {
    const targetUrl = item?.link || item?.url;
    if (!targetUrl) return false;

    // 1. Direct matchPath check
    const isDashboard =
      item.id === 'dashboard' ||
      item.id === 'teacher-dashboard' ||
      item.id === 'principal-dashboard' ||
      item.id === 'admin-dashboard' ||
      targetUrl === '/' ||
      targetUrl === '/dashboard' ||
      targetUrl === '/teacher/dashboard' ||
      targetUrl === '/principal/dashboard' ||
      targetUrl === '/admin/dashboard';

    if (matchPath({ path: targetUrl, end: isDashboard }, pathname)) {
      return true;
    }

    // 2. Root / Dashboard aliases match
    if (
      isDashboard &&
      (pathname === '/' ||
        pathname === '/dashboard' ||
        pathname === '/teacher/dashboard' ||
        pathname === '/teacher' ||
        pathname === '/principal/dashboard' ||
        pathname === '/principal' ||
        pathname === '/admin/dashboard' ||
        pathname === '/admin')
    ) {
      return true;
    }

    // 3. Feature segment matching across child/detail sub-pages
    // e.g. targetUrl = '/teacher/assignments' or '/assignments'
    // matches pathname = '/teacher/assignments', '/assignments', '/teacher/assignments/123', etc.
    const targetSegments = targetUrl.split('/').filter(Boolean);
    const pathSegments = pathname.split('/').filter(Boolean);

    const mainTargetSegment = targetSegments[targetSegments.length - 1];
    if (mainTargetSegment && mainTargetSegment !== 'dashboard') {
      if (pathSegments.includes(mainTargetSegment)) {
        return true;
      }
    }

    // 4. Role prefix stripped match
    const strippedTarget = targetUrl.replace(/^\/(teacher|student|principal|admin)/, '');
    const strippedPath = pathname.replace(/^\/(teacher|student|principal|admin)/, '');

    if (strippedTarget && strippedTarget !== '/' && strippedPath.startsWith(strippedTarget)) {
      return true;
    }

    return false;
  }, [item?.link, item?.url, item.id, pathname]);

  const [hoverStatus, setHover] = useState(false);

  const compareSize = () => {
    const compare = ref.current && ref.current.scrollWidth > ref.current.clientWidth;
    setHover(compare);
  };

  useEffect(() => {
    compareSize();
    window.addEventListener('resize', compareSize);
    window.removeEventListener('resize', compareSize);
  }, []);

  const Icon = item?.icon;
  const itemIcon = item?.icon ? (
    <Icon stroke={1.5} size={drawerOpen ? '20px' : '24px'} style={{ ...(isParents && { fontSize: 20, stroke: '1.5' }) }} />
  ) : (
    <FiberManualRecordIcon sx={{ width: isSelected ? 8 : 6, height: isSelected ? 8 : 6 }} fontSize={level > 0 ? 'inherit' : 'medium'} />
  );

  let itemTarget = '_self';
  if (item.target) {
    itemTarget = '_blank';
  }

  const itemHandler = () => {
    if (downMD) handlerDrawerOpen(false);

    if (isParents && setSelectedID) {
      setSelectedID();
    }
  };

  return (
    <Tooltip title={!drawerOpen ? item.title : ''} placement="right" arrow disableHoverListener={drawerOpen}>
      <ListItemButton
        component={Link}
        to={item.url}
        target={itemTarget}
        disabled={item.disabled}
        disableRipple={!drawerOpen}
        sx={{
          zIndex: 1201,
          borderRadius: `${borderRadius}px`,
          mb: 0.5,
          ...(drawerOpen && level !== 1 && { ml: `${level * 18}px` }),
          ...(!drawerOpen && { px: 1, justifyContent: 'center' }),
          ...((!drawerOpen || level !== 1) && {
            py: level === 1 ? 0 : 1,
            '&:hover': { bgcolor: 'transparent' },
            '&.Mui-selected': {
              '&:hover': { bgcolor: 'transparent' },
              bgcolor: 'transparent'
            }
          })
        }}
        selected={isSelected}
        onClick={() => itemHandler()}
      >
        <ButtonBase aria-label="theme-icon" sx={{ borderRadius: `${borderRadius}px` }} disableRipple={drawerOpen}>
          <ListItemIcon
            sx={{
              minWidth: level === 1 ? 36 : 18,
              color: isSelected ? 'secondary.main' : 'text.primary',
              ...(!drawerOpen &&
                level === 1 && {
                  borderRadius: `${borderRadius}px`,
                  width: 46,
                  height: 46,
                  alignItems: 'center',
                  justifyContent: 'center',
                  '&:hover': { bgcolor: 'secondary.light' },
                  ...(isSelected && {
                    bgcolor: 'secondary.light',
                    '&:hover': { bgcolor: 'secondary.light' }
                  })
                })
            }}
          >
            {itemIcon}
          </ListItemIcon>
        </ButtonBase>

        {(drawerOpen || (!drawerOpen && level !== 1)) && (
          <Tooltip title={item.title} disableHoverListener={!hoverStatus}>
            <ListItemText
              sx={{ my: 0 }}
              sx={{ my: 0.5 }}
              primary={
                <Typography
                  ref={ref}
                  noWrap
                  variant={isSelected ? 'h5' : 'body1'}
                  variant={isSelected ? 'subtitle1' : 'body1'}
                  sx={{
                    color: 'inherit',
                    fontSize: '0.84rem',
                    fontWeight: isSelected ? 600 : 500,
                    lineHeight: 1.3
                    fontSize: '0.875rem',
                    fontWeight: isSelected ? 600 : 400,
                    lineHeight: 1.5
                  }}
                >
                  {item.title}
                </Typography>
              }
              secondary={
                item.caption && (
                  <Typography
                    variant="caption"
                    gutterBottom
                    sx={{
                      display: 'block',
                      fontSize: '0.6875rem',
                      fontWeight: 500,
                      color: 'text.secondary',
                      textTransform: 'capitalize',
                      lineHeight: 1.66
                    }}
                  >
                    {item.caption}
                  </Typography>
                )
              }
            />
          </Tooltip>
        )}

        <Activity mode={drawerOpen && item.chip ? 'visible' : 'hidden'}>
          <Chip
            color={item.chip?.color}
            variant={item.chip?.variant}
            size={item.chip?.size}
            label={item.chip?.label}
            avatar={
              <Activity mode={item.chip?.avatar ? 'visible' : 'hidden'}>
                <Avatar>{item.chip?.avatar}</Avatar>
              </Activity>
            }
          />
        </Activity>
      </ListItemButton>
    </Tooltip>
  );
}

NavItem.propTypes = { item: PropTypes.any, level: PropTypes.number, isParents: PropTypes.bool, setSelectedID: PropTypes.func };
