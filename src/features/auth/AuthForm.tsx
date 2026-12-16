import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { toFieldErrors } from '@/lib/validation';
import { signIn, signUp } from './api';
import { credentialsSchema } from './schemas';

type Mode = 'sign-in' | 'sign-up';

type Props = {
  initialMode?: Mode;
  onSignedIn: () => void;
};

export function AuthForm({ initialMode = 'sign-in', onSignedIn }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    setNotice(null);

    const parsed = credentialsSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    if (mode === 'sign-in') {
      const result = await signIn(parsed.data);
      setSubmitting(false);
      if (!result.ok) return setFormError(result.error);
      onSignedIn();
    } else {
      const result = await signUp(parsed.data, `${window.location.origin}/onboarding`);
      setSubmitting(false);
      if (!result.ok) return setFormError(result.error);
      if (result.data.needsEmailConfirmation) {
        setNotice('Check your email to confirm your account, then sign in.');
      } else {
        onSignedIn();
      }
    }
  }

  const isSignIn = mode === 'sign-in';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-display text-ink-950 text-echo animate-echo">
          {isSignIn ? 'Sign in' : 'Create your account'}
        </h1>
        <p className="mt-4 text-ink-500">
          {isSignIn ? 'Welcome back. Your people are waiting.' : 'Free to join. Takes about two minutes.'}
        </p>
      </div>

      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldErrors.email}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete={isSignIn ? 'current-password' : 'new-password'}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={fieldErrors.password}
        hint={isSignIn ? undefined : 'At least 8 characters.'}
      />

      {formError && <Alert tone="error">{formError}</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}

      <Button type="submit" size="lg" block disabled={submitting}>
        {submitting ? 'Please wait…' : isSignIn ? 'Sign in' : 'Sign up'}
      </Button>

      <button
        type="button"
        onClick={() => setMode(isSignIn ? 'sign-up' : 'sign-in')}
        className="w-full text-sm text-ink-500 underline underline-offset-4 hover:text-ink-950"
      >
        {isSignIn ? 'New here? Create an account' : 'Already have an account? Sign in'}
      </button>
    </form>
  );
}
