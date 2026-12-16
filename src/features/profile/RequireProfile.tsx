import { Navigate, Outlet } from 'react-router';
import { useAuth } from '@/features/auth/auth-context';
import { useMyProfile } from './useMyProfile';

/** Route guard (nest inside RequireAuth): sends users without a finished profile to /onboarding. */
export function RequireProfile() {
  const auth = useAuth();
  if (auth.status !== 'authenticated') return <Navigate to="/auth" replace />;
  return <ProfileGate userId={auth.session.user.id} />;
}

function ProfileGate({ userId }: { userId: string }) {
  const state = useMyProfile(userId);
  if (state.status === 'loading') return <p className="p-8 text-center text-slate-500">Loading…</p>;
  if (state.status === 'error') {
    return (
      <p role="alert" className="p-8 text-center text-red-600">
        {state.error}
      </p>
    );
  }
  if (!state.profile?.onboardedAt) return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}
