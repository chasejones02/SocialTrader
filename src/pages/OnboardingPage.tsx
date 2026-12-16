import { useNavigate } from 'react-router';
import { CenteredShell } from '@/components/layout/CenteredShell';
import { OnboardingForm } from '@/features/profile/OnboardingForm';

export function OnboardingPage() {
  const navigate = useNavigate();
  return (
    <CenteredShell width="lg">
      <OnboardingForm onSaved={() => navigate('/discover', { replace: true })} />
    </CenteredShell>
  );
}
