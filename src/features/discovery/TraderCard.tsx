import { Link } from 'react-router';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { labelFor } from '@/features/profile/constants';
import { cx } from '@/lib/cx';
import { LocationLine } from './LocationLine';
import { MatchScore } from './MatchScore';
import type { SharedInterests } from './scoring';
import type { TraderMatch } from './types';

type Props = { trader: TraderMatch; shared: SharedInterests; href: string; index?: number };

const shortLevel = (v: string) => labelFor(v).replace(/\s*\(.*\)/, '');

export function TraderCard({ trader, shared, href, index = 0 }: Props) {
  return (
    <Link
      to={href}
      aria-label={`${trader.displayName}, ${trader.matchScore}% match`}
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
      className="group flex animate-rise flex-col border border-line bg-surface p-6 transition-colors duration-200 hover:border-ink-950"
    >
      <div className="flex items-start gap-4">
        <Avatar name={trader.displayName} seed={trader.id} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-xl font-bold tracking-display text-ink-950">{trader.displayName}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Badge>{shortLevel(trader.experienceLevel)}</Badge>
            <LocationLine cityLabel={trader.cityLabel} distanceBand={trader.distanceBand} isRemote={trader.isRemote} />
          </div>
        </div>
        <MatchScore score={trader.matchScore} />
      </div>

      {trader.bio && <p className="mt-5 line-clamp-2 text-[15px] leading-relaxed text-ink-600">{trader.bio}</p>}

      <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Markets and styles">
        {trader.markets.map((m) => {
          const isShared = shared.markets.includes(m);
          return (
            <li
              key={m}
              data-shared={isShared}
              className={cx(
                'border px-2.5 py-0.5 text-xs',
                isShared ? 'border-ink-950 bg-ink-950 text-paper' : 'border-line-strong text-ink-500',
              )}
            >
              {labelFor(m)}
            </li>
          );
        })}
        {trader.strategies.slice(0, 2).map((s) => {
          const isShared = shared.strategies.includes(s);
          return (
            <li
              key={s}
              data-shared={isShared}
              className={cx('border border-dashed px-2.5 py-0.5 text-xs', isShared ? 'border-ink-950 text-ink-950' : 'border-line-strong text-ink-500')}
            >
              {labelFor(s)}
            </li>
          );
        })}
      </ul>

      <div className="mt-auto pt-5">
        <p className="border-t border-line pt-4 text-xs leading-relaxed text-ink-500">
          <span className="font-mono uppercase tracking-[0.14em] text-ink-400">Looking for — </span>
          {trader.goals.map(labelFor).join(' · ')}
        </p>
      </div>
    </Link>
  );
}
