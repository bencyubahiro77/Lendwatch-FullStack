import { Navigate } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import type { AuthState, ProtectedRouteProps } from '@/types/index';


export default function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAppSelector<AuthState>((state) => state.auth);

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role-based access control
  if (requireAdmin) {
    if (!user || user.role !== 'Admin') {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
}
