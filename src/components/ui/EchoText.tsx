import type { ElementType, ReactNode } from 'react';
import { cx } from '@/lib/cx';

type Props = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Animate the echo layers sliding out on mount. */
  animate?: boolean;
  'aria-hidden'?: boolean;
};

/**
 * Heavy uppercase display type with stacked gray "echo" layers behind it.
 * Inside a dark section, put `on-dark` on an ancestor to switch echo colors.
 */
export function EchoText({ children, as: Tag = 'span', className, animate = true, ...rest }: Props) {
  return (
    <Tag
      className={cx(
        'block font-display font-extrabold uppercase leading-[0.86] tracking-display text-echo',
        animate && 'animate-echo',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
