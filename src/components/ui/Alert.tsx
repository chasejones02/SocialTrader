import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

type Tone = 'error' | 'success' | 'info';

const tones: Record<Tone, string> = {
  error: 'border-danger-600/30 bg-danger-50 text-danger-600',
  success: 'border-ink-900 bg-surface text-ink-900',
  info: 'border-line bg-surface text-ink-700',
};

export function Alert({ tone = 'info', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('border px-4 py-3 text-sm', tones[tone])}>
      {children}
    </div>
  );
}
