// ==============================|| ERROR BOUNDARY ||============================== //

import React from 'react';
import PropTypes from 'prop-types';
import { Card, CardContent, Typography, Button, Box } from '@mui/material';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" p={2}>
          <Card elevation={3} sx={{ maxWidth: 400, textAlign: 'center', p: 2 }}>
            <CardContent>
              <Typography variant="h5" color="error" gutterBottom>
                Terjadi kesalahan pada sistem
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                Maaf, terjadi kesalahan saat memuat halaman ini. Silakan coba muat ulang atau kembali ke beranda.
              </Typography>
              <Box display="flex" justifyContent="center" gap={2}>
                <Button variant="contained" color="primary" onClick={this.handleReload}>
                  Muat Ulang Halaman
                </Button>
                <Button variant="outlined" color="primary" onClick={this.handleHome}>
                  Kembali ke Beranda
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node
};

export default ErrorBoundary;
