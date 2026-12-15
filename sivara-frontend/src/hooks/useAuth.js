import { useContext } from 'react';
import { AuthContext } from 'contexts/AuthContext';

// ==============================|| SIVARA LMS — USE AUTH HOOK ||============================== //

export default function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
