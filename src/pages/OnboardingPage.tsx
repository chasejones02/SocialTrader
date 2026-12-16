import { useNavigate } from 'react-router';
import { OnboardingForm } from '@/features/profile/OnboardingForm';
import { PageShell } from './Layout';

export function OnboardingPage() {
  const navigate = useNavigate();
  return (
    <PageShell>
      <OnboardingForm onSaved={() => navigate('/app', { replace: true })} />
    </PageShell>
  );
}
