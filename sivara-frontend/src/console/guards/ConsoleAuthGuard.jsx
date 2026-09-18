import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useConsoleAuth } from '../contexts/ConsoleAuthContext';
import { Box, CircularProgress } from '@mui/material';

export default function ConsoleAuthGuard({ children }) {
  const { isAuthenticated, isLoading } = useConsoleAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          bgcolor: 'background.default',
        }}
      >
        <CircularProgress size={36} color="secondary" />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
