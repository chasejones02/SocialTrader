import { Navigate, useNavigate } from 'react-router';
import { AuthForm } from '@/features/auth/AuthForm';
import { useAuth } from '@/features/auth/auth-context';
import { PageShell } from './Layout';

export function AuthPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  if (auth.status === 'authenticated') return <Navigate to="/app" replace />;
  return (
    <PageShell>
      <div className="mx-auto max-w-sm">
        <AuthForm onSignedIn={() => navigate('/app', { replace: true })} />
      </div>
    </PageShell>
  );
}
