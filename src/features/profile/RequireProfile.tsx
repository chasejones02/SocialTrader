import { Navigate, Outlet } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/auth-context';
import { MyProfileContext } from './profile-context';
import { useMyProfile } from './useMyProfile';

/**
 * Route guard (nest inside RequireAuth): sends users without a finished profile to
 * /onboarding, and provides the profile to child routes via MyProfileContext.
 */
export function RequireProfile() {
  const auth = useAuth();
  if (auth.status !== 'authenticated') return <Navigate to="/auth" replace />;
  return <ProfileGate userId={auth.session.user.id} />;
}

function ProfileGate({ userId }: { userId: string }) {
  const state = useMyProfile(userId);
  if (state.status === 'loading') return <Spinner />;
  if (state.status === 'error') {
    return (
      <div className="mx-auto max-w-md p-8">
        <Alert tone="error">{state.error}</Alert>
      </div>
    );
  }
  if (!state.profile?.onboardedAt) return <Navigate to="/onboarding" replace />;
  return (
    <MyProfileContext.Provider value={state.profile}>
      <Outlet />
    </MyProfileContext.Provider>
  );
}
