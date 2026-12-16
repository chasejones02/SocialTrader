import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from '@/components/ui/Logo';
import { cx } from '@/lib/cx';

/** Focused single-column layout for auth and onboarding. */
export function CenteredShell({ children, width = 'sm' }: { children: ReactNode; width?: 'sm' | 'lg' }) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center px-5 sm:px-8">
          <Link to="/" aria-label="SocialTrader home">
            <Logo />
          </Link>
        </div>
      </header>
      <main className={cx('mx-auto px-5 pb-20 pt-12 sm:pt-20', width === 'sm' ? 'max-w-md' : 'max-w-2xl')}>
        <div className="animate-rise">{children}</div>
      </main>
    </div>
  );
}
