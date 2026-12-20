import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRole }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    if (allowedRole === 'ADMIN') {
      return <Navigate to="/admin/login" replace />;
    }
    if (location.pathname === '/citizen/submit') {
      return <Navigate to="/citizen/register?from=submit" replace />;
    }
    return <Navigate to="/citizen/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === 'ADMIN' ? '/admin/dashboard' : '/citizen/dashboard'}
        replace
      />
    );
  }

  return <Outlet />;
}
