import { cx } from '@/lib/cx';

/** Circular 0–100 score gauge (monochrome: darker = stronger match). */
export function MatchScore({ score, size = 'md' }: { score: number; size?: 'md' | 'lg' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const r = 21;
  const circumference = 2 * Math.PI * r;
  const tone = clamped >= 75 ? 'text-ink-950' : clamped >= 50 ? 'text-ink-500' : 'text-ink-300';
  return (
    <div role="img" aria-label={`${clamped}% match`} className={cx('relative shrink-0', size === 'lg' ? 'size-24' : 'size-14')}>
      <svg viewBox="0 0 48 48" className="size-full -rotate-90">
        <circle cx="24" cy="24" r={r} fill="none" strokeWidth="2" className="stroke-ink-100" />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          strokeWidth="2"
          stroke="currentColor"
          className={tone}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={cx('font-display font-extrabold tracking-display text-ink-950', size === 'lg' ? 'text-2xl' : 'text-base')}>{clamped}</span>
        <span className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-ink-400">match</span>
      </span>
    </div>
  );
}
