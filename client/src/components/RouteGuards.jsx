import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader } from './Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const ProtectedRoute = ({ adminOnly = false }) => {
  const { loading, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <Loader full label="Checking your session…" />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};