import { cx } from '@/lib/cx';
import { initialsOf, PALETTE, paletteIndex } from './avatar-utils';

const sizes = { sm: 'size-9 text-sm', md: 'size-12 text-base', lg: 'size-20 text-2xl' } as const;

export function Avatar({ name, seed, size = 'md' }: { name: string; seed: string; size?: keyof typeof sizes }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold tracking-tight',
        sizes[size],
        PALETTE[paletteIndex(seed)],
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
