import type { PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';
import type { Role } from '../types';
import { useAuth } from '../hooks/useAuth';

interface RoleRouteProps extends PropsWithChildren {
  role: Role;
}

export default function RoleRoute({ children, role }: RoleRouteProps) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    const fallback = user.role === 'owner' ? '/owner/hotels' : '/hotels';
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
}
