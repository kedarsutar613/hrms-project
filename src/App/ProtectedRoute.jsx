import { Navigate, Outlet, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ allowedRoles }) {
  const token = localStorage.getItem('token');

  let user = null;
  let role = null;

  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      user = JSON.parse(userStr);
      role = user?.role;
    }
  } catch (err) {
    console.error('Error parsing user from localStorage:', err);
  }

  const location = useLocation();

  if (!token) return <Navigate to="/login" replace />;
  if (
    allowedRoles &&
    (!role || !allowedRoles.some((r) => r.toUpperCase() === role.toUpperCase()))
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
