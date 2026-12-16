import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from './auth-context';

/** Route guard: renders child routes only for signed-in users. */
export function RequireAuth() {
  const auth = useAuth();
  const location = useLocation();

  if (auth.status === 'loading') {
    return <p className="p-8 text-center text-slate-500">Loading…</p>;
  }
  if (auth.status === 'anonymous') {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
