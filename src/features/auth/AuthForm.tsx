import { useState, type FormEvent } from 'react';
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
      const result = await signUp(parsed.data);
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
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <h1 className="text-2xl font-semibold">{isSignIn ? 'Sign in' : 'Create your account'}</h1>

      <label className="block">
        <span className="text-sm font-medium">Email</span>
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(fieldErrors.email)}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
        />
        {fieldErrors.email && <span className="text-sm text-red-600">{fieldErrors.email}</span>}
      </label>

      <label className="block">
        <span className="text-sm font-medium">Password</span>
        <input
          type="password"
          autoComplete={isSignIn ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={Boolean(fieldErrors.password)}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
        />
        {fieldErrors.password && <span className="text-sm text-red-600">{fieldErrors.password}</span>}
      </label>

      {formError && (
        <p role="alert" className="text-sm text-red-600">
          {formError}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-emerald-700">
          {notice}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-md bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {submitting ? 'Please wait…' : isSignIn ? 'Sign in' : 'Sign up'}
      </button>

      <button
        type="button"
        onClick={() => setMode(isSignIn ? 'sign-up' : 'sign-in')}
        className="w-full text-sm text-slate-600 underline"
      >
        {isSignIn ? 'New here? Create an account' : 'Already have an account? Sign in'}
      </button>
    </form>
  );
}
