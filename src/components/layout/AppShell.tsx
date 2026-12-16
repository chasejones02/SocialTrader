import { Link, NavLink, Outlet } from 'react-router';
import { CompassIcon, UserIcon } from '@/components/ui/icons';
import { Logo } from '@/components/ui/Logo';
import { cx } from '@/lib/cx';

const NAV = [
  { to: '/discover', label: 'Discover', Icon: CompassIcon },
  { to: '/profile', label: 'Profile', Icon: UserIcon },
];

/** Signed-in layout: top bar on desktop, bottom tab bar on mobile. */
export function AppShell() {
  return (
    <div className="min-h-dvh pb-20 sm:pb-0">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link to="/discover" aria-label="SocialTrader home">
            <Logo />
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-8 sm:flex">
            {NAV.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cx(
                    'border-b py-1 text-[13px] uppercase tracking-[0.1em] transition-colors',
                    isActive ? 'border-ink-950 text-ink-950' : 'border-transparent text-ink-500 hover:text-ink-950',
                  )
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <Outlet />
      </main>

      <nav
        aria-label="Primary mobile"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        <ul className="grid grid-cols-2">
          {NAV.map(({ to, label, Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  cx(
                    'flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em]',
                    isActive ? 'text-ink-950' : 'text-ink-400',
                  )
                }
              >
                <Icon className="size-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
