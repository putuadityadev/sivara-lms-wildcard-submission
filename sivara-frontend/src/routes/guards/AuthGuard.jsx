import PropTypes from 'prop-types';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import useAuth from 'hooks/useAuth';
import Loader from 'ui-component/Loader';

/**
 * ========================================================
 * SIVARA LMS — AUTH GUARD
 * ========================================================
 * Protects routes requiring user authentication.
 * Displays global loader while session is being verified.
 * Redirects unauthenticated visitors to /login with origin saved in state.
 */
export default function AuthGuard({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children || <Outlet />;
}

AuthGuard.propTypes = {
  children: PropTypes.node
};
