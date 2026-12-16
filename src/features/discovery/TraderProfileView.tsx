import type { ReactNode } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { EchoText } from '@/components/ui/EchoText';
import { labelFor } from '@/features/profile/constants';
import type { DistanceBand } from '@/lib/location';
import { LocationLine } from './LocationLine';
import { matchReasons } from './match-reasons';
import { MatchScore } from './MatchScore';
import type { SharedInterests } from './scoring';
import type { MatchProfile } from './types';

export type TraderProfileData = MatchProfile & {
  id: string;
  displayName: string;
  bio: string;
  cityLabel: string;
  distanceBand: DistanceBand | null;
  isRemote: boolean;
};

type Props = {
  trader: TraderProfileData;
  score?: number;
  shared?: SharedInterests;
  actions?: ReactNode;
};

function Row({ label, values }: { label: string; values: readonly string[] }) {
  if (values.length === 0) return null;
  return (
    <div className="grid gap-3 border-t border-line py-5 sm:grid-cols-[160px_1fr]">
      <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-400">{label}</dt>
      <dd className="flex flex-wrap gap-1.5">
        {values.map((v) => (
          <span key={v} className="border border-line-strong px-2.5 py-0.5 text-sm text-ink-700">
            {labelFor(v)}
          </span>
        ))}
      </dd>
    </div>
  );
}

export function TraderProfileView({ trader, score, shared, actions }: Props) {
  const reasons = shared ? matchReasons(shared) : [];
  const firstName = trader.displayName.trim().split(/\s+/)[0] ?? trader.displayName;
  return (
    <div className="space-y-6">
      <section className="border border-line bg-surface">
        <div className="overflow-hidden border-b border-line bg-paper px-6 pb-6 pt-10 sm:px-10">
          <EchoText aria-hidden className="truncate text-[clamp(3rem,12vw,7.5rem)] text-ink-950">
            {firstName}
          </EchoText>
        </div>
        <div className="px-6 py-8 sm:px-10">
          <div className="flex items-start justify-between gap-6">
            <div className="flex items-center gap-5">
              <Avatar name={trader.displayName} seed={trader.id} size="lg" />
              <div>
                <h1 className="font-display text-3xl font-bold leading-tight tracking-display text-ink-950 sm:text-4xl">
                  {trader.displayName}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <Badge tone="solid">{labelFor(trader.experienceLevel)}</Badge>
                  <LocationLine cityLabel={trader.cityLabel} distanceBand={trader.distanceBand} isRemote={trader.isRemote} />
                </div>
              </div>
            </div>
            {score !== undefined && <MatchScore score={score} size="lg" />}
          </div>
          {trader.bio && <p className="mt-6 max-w-prose text-lg leading-relaxed text-ink-600">{trader.bio}</p>}
          {actions && <div className="mt-8 flex flex-wrap items-center gap-4">{actions}</div>}
        </div>
      </section>

      {reasons.length > 0 && (
        <section className="border border-ink-950 bg-surface px-6 py-8 sm:px-10">
          <h2 className="font-display text-xl font-bold tracking-display text-ink-950">Why you match</h2>
          <ul className="mt-5 space-y-3">
            {reasons.map((r) => (
              <li key={r} className="flex gap-3 text-ink-800">
                <span className="mt-2 size-1.5 shrink-0 bg-ink-950" aria-hidden="true" />
                {r}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="border border-line bg-surface px-6 pb-2 sm:px-10">
        <dl>
          <div className="py-6">
            <h2 className="font-display text-xl font-bold tracking-display text-ink-950">Trading profile</h2>
          </div>
          <Row label="Markets" values={trader.markets} />
          <Row label="Style" values={trader.strategies} />
          <Row label="Looking for" values={trader.goals} />
          <Row label="Available" values={trader.availability} />
        </dl>
      </section>
    </div>
  );
}
