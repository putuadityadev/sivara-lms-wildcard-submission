// ==============================|| NETWORK STATUS BANNER ||============================== //

import React, { useState, useEffect } from 'react';
import { Alert, Collapse, Box } from '@mui/material';
import { IconWifiOff, IconWifi } from '@tabler/icons-react';
import useNetworkStatus from '../hooks/useNetworkStatus';

const NetworkStatusBanner = () => {
  const { isOnline, wasOffline } = useNetworkStatus();
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    if (isOnline && wasOffline) {
      setShowReconnected(true);
      const timer = setTimeout(() => {
        setShowReconnected(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, wasOffline]);

  const showOffline = !isOnline;
  const showOnline = isOnline && showReconnected;

  return (
    <Box sx={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999 }}>
      <Collapse in={showOffline}>
        <Alert severity="error" icon={<IconWifiOff />} sx={{ borderRadius: 0, justifyContent: 'center' }}>
          Koneksi internet terputus. Data yang belum tersimpan mungkin hilang.
        </Alert>
      </Collapse>
      <Collapse in={showOnline}>
        <Alert severity="success" icon={<IconWifi />} sx={{ borderRadius: 0, justifyContent: 'center' }}>
          Koneksi internet pulih.
        </Alert>
      </Collapse>
    </Box>
  );
};

export default NetworkStatusBanner;
