import type { PropsWithChildren } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ children }: PropsWithChildren) {
  const location = useLocation();
  const { isLoading, token, user } = useAuth();

  if (isLoading) {
    return (
      <div className="route-loader">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
