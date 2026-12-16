import { CenteredShell } from '@/components/layout/CenteredShell';
import { ButtonLink } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <CenteredShell>
      <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-ink-400">404</p>
      <h1 className="mt-4 font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-display text-ink-950 text-echo animate-echo">Page not found</h1>
      <p className="mt-2 text-ink-500">That page doesn't exist or has moved.</p>
      <ButtonLink to="/" className="mt-6">
        Go home
      </ButtonLink>
    </CenteredShell>
  );
}
