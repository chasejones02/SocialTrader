import { cx } from '@/lib/cx';

/** Wordmark: heavy wide Syne, uppercase. */
export function Logo({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <span
      className={cx(
        'font-display text-[19px] font-extrabold uppercase leading-none tracking-[-0.04em]',
        inverse ? 'text-paper' : 'text-ink-950',
        className,
      )}
    >
      SocialTrader
    </span>
  );
}
