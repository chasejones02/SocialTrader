import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { toFieldErrors } from '@/lib/validation';
import { joinWaitlist } from './api';
import { waitlistSchema } from './schemas';

const input =
  'h-14 w-full border border-ink-600 bg-transparent px-5 text-[15px] text-paper placeholder:text-ink-500 transition-colors hover:border-ink-400 focus:border-paper focus:outline-none';

/** Dark-surface waitlist capture (email + city) used on the landing page. */
export function WaitlistForm() {
  const [email, setEmail] = useState('');
  const [cityLabel, setCityLabel] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done'>('idle');
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    const parsed = waitlistSchema.safeParse({ email, cityLabel });
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setStatus('submitting');
    const result = await joinWaitlist(parsed.data);
    if (!result.ok) {
      setStatus('idle');
      setFormError(result.error);
      return;
    }
    setStatus('done');
  }

  if (status === 'done') {
    return (
      <p role="status" className="border border-ink-600 px-6 py-5 text-center text-paper">
        You're on the list for <strong>{cityLabel.trim()}</strong>. We'll email you when your city opens.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1.3fr_1fr_auto]">
        <div>
          <label htmlFor="wl-email" className="sr-only">Email</label>
          <input id="wl-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(errors.email)} className={input} />
          {errors.email && <p className="mt-1.5 text-sm text-danger-300">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="wl-city" className="sr-only">City</label>
          <input id="wl-city" autoComplete="address-level2" placeholder="Your city" value={cityLabel} onChange={(e) => setCityLabel(e.target.value)} aria-invalid={Boolean(errors.cityLabel)} className={input} />
          {errors.cityLabel && <p className="mt-1.5 text-sm text-danger-300">{errors.cityLabel}</p>}
        </div>
        <Button type="submit" variant="muted" size="lg" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Joining…' : 'Join the waitlist'}
        </Button>
      </div>
      {formError && <Alert tone="error">{formError}</Alert>}
    </form>
  );
}
