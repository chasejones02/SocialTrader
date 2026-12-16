import { Navigate, useNavigate } from 'react-router';
import { CenteredShell } from '@/components/layout/CenteredShell';
import { AuthForm } from '@/features/auth/AuthForm';
import { useAuth } from '@/features/auth/auth-context';

export function AuthPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  if (auth.status === 'authenticated') return <Navigate to="/discover" replace />;
  return (
    <CenteredShell>
      <AuthForm onSignedIn={() => navigate('/discover', { replace: true })} />
    </CenteredShell>
  );
}
