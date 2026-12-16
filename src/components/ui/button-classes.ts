import { cx } from '@/lib/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'muted' | 'ghost' | 'inverse' | 'outline-light' | 'pill';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 font-semibold uppercase tracking-[0.14em] transition-colors duration-200 disabled:pointer-events-none disabled:opacity-40';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-ink-900 text-paper hover:bg-ink-700',
  secondary: 'border border-ink-900 text-ink-900 hover:bg-ink-900 hover:text-paper',
  muted: 'bg-ink-300 text-ink-950 hover:bg-ink-200',
  ghost: 'text-ink-500 hover:text-ink-900',
  inverse: 'bg-paper text-ink-950 hover:bg-white',
  'outline-light': 'border border-paper/70 text-paper hover:bg-paper hover:text-ink-950',
  pill: 'rounded-full border border-ink-900 font-medium tracking-[0.08em] text-ink-900 hover:bg-ink-900 hover:text-paper',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[11px]',
  md: 'h-11 px-6 text-xs',
  lg: 'h-14 px-8 text-[13px]',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', extra?: string) {
  return cx(base, variants[variant], sizes[size], extra);
}
