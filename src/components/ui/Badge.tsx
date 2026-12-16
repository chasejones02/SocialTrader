import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

type Tone = 'neutral' | 'solid' | 'outline';

const tones: Record<Tone, string> = {
  neutral: 'bg-ink-100 text-ink-700',
  solid: 'bg-ink-900 text-paper',
  outline: 'border border-line-strong text-ink-500',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]', tones[tone], className)}>
      {children}
    </span>
  );
}
