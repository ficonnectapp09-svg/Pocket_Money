import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedLayout({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || user?.role !== 'SUPER_ADMIN') {
    return <Navigate to="/login" replace />;
  }
  return children;
}
