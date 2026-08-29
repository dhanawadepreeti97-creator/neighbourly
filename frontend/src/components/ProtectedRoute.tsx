import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '@/context/AppContext';

interface Props {
  children: React.ReactNode;
}

/**
 * Wraps authenticated-only routes.
 * - While session restore is in progress (authLoading) → show nothing (avoids flash redirect)
 * - If not authenticated → redirect to /login with `from` state so login can redirect back
 * - If authenticated → render children
 */
export function ProtectedRoute({ children }: Props) {
  const { isAuthenticated, authLoading } = useApp();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
