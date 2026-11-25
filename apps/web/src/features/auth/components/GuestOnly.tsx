import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { PageLoading } from '../../../components/feedback/PageLoading';
import { resolveRedirect } from '../utils/redirect';
import { useAuth } from '../useAuth';

export function GuestOnly() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <PageLoading />;
  }

  if (status === 'authenticated') {
    return <Navigate to={resolveRedirect(location.state)} replace />;
  }

  return <Outlet />;
}
