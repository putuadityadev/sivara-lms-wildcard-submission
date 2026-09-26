import PropTypes from 'prop-types';
import { Outlet } from 'react-router-dom';
import useAuth from 'hooks/useAuth';
import Loader from 'ui-component/Loader';
import UnauthorizedPage from 'views/error/UnauthorizedPage';

/**
 * ========================================================
 * SIVARA LMS — ROLE GUARD (RBAC)
 * ========================================================
 * Enforces role-based permissions on routes.
 * If user does not have an allowed role:
 * - Renders UnauthorizedPage (403) with context about required role vs user's role.
 * - Prevents protected child components from mounting or making unauthorized API calls.
 */
export default function RoleGuard({ allowedRoles = [], fallback = null, children }) {
  const { role, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return null;
  }

  const userRole = (role || '').toLowerCase();
  const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());

  const isAuthorized = normalizedAllowed.includes(userRole);

  if (!isAuthorized) {
    if (fallback) {
      return fallback;
    }
    return <UnauthorizedPage allowedRoles={allowedRoles} />;
  }

  return children || <Outlet />;
}

RoleGuard.propTypes = {
  allowedRoles: PropTypes.arrayOf(PropTypes.string).isRequired,
  fallback: PropTypes.node,
  children: PropTypes.node
};
