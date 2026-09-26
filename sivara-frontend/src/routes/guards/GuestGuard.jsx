import PropTypes from 'prop-types';
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from 'hooks/useAuth';
import Loader from 'ui-component/Loader';

/**
 * ========================================================
 * SIVARA LMS — GUEST GUARD
 * ========================================================
 * Guards guest-only routes (e.g. /login, /register).
 * If user is already authenticated, redirects directly to their role home dashboard.
 */
export default function GuestGuard({ children }) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  if (isAuthenticated && user) {
    return <Navigate to={user.homePath || `/${user.role}/dashboard`} replace />;
  }

  return children || <Outlet />;
}

GuestGuard.propTypes = {
  children: PropTypes.node
};
