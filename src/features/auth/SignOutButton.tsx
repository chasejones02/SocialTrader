import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import { signOut } from './api';

export function SignOutButton() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    const result = await signOut();
    if (!result.ok) return setError(result.error);
    navigate('/', { replace: true });
  }

  return (
    <div className="space-y-2">
      <Button variant="secondary" onClick={handleClick}>
        Sign out
      </Button>
      {error && <p role="alert" className="text-sm text-danger-600">{error}</p>}
    </div>
  );
}
