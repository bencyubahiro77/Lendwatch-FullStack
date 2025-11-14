import { Navigate } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import type { AuthState, ProtectedRouteProps } from '@/types/index';


export default function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAppSelector<AuthState>((state) => state.auth);

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role from localStorage for role-based access control
  if (requireAdmin) {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      // Check if user has Admin role
      if (userData.role !== 'Admin') {
        return <Navigate to="/dashboard" replace />;
      }
    } else if (!user?.is_admin) {
      // Fallback to Redux state if localStorage is not available
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
}
