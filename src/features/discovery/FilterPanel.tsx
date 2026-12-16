import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { EXPERIENCE_LEVELS, labelFor, MARKETS, STRATEGIES } from '@/features/profile/constants';
import { cx } from '@/lib/cx';
import { RADIUS_OPTIONS, type RadiusMiles } from './constants';
import { DEFAULT_FILTERS, toggleValue } from './filters';
import type { DiscoveryFilters } from './types';

type Props = {
  filters: DiscoveryFilters;
  onChange: (filters: DiscoveryFilters) => void;
  remoteAllowed: boolean;
};

const shortLevel = (v: string) => labelFor(v).replace(/\s*\(.*\)/, '');

export function RadiusControl({ value, onChange }: { value: RadiusMiles; onChange: (r: RadiusMiles) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">Search radius</legend>
      <div className="inline-flex border border-ink-950">
        {RADIUS_OPTIONS.map((r) => (
          <label
            key={r}
            className={cx(
              'cursor-pointer border-r border-ink-950 px-3.5 py-2 font-mono text-[11px] uppercase transition-colors last:border-r-0 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink-900',
              value === r ? 'bg-ink-950 text-paper' : 'text-ink-600 hover:bg-ink-100',
            )}
          >
            <input type="radio" name="radius" className="sr-only" checked={value === r} onChange={() => onChange(r)} />
            {r} mi
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FilterPanel({ filters, onChange, remoteAllowed }: Props) {
  const set = (patch: Partial<DiscoveryFilters>) => onChange({ ...filters, ...patch });
  return (
    <div className="space-y-7">
      <ChipGroup
        legend="Markets"
        size="sm"
        options={MARKETS}
        selected={filters.markets}
        onToggle={(v) => set({ markets: toggleValue(filters.markets, v) })}
        labelFor={labelFor}
      />
      <ChipGroup
        legend="Experience"
        size="sm"
        options={EXPERIENCE_LEVELS}
        selected={filters.experience}
        onToggle={(v) => set({ experience: toggleValue(filters.experience, v) })}
        labelFor={shortLevel}
      />
      <ChipGroup
        legend="Trading style"
        size="sm"
        options={STRATEGIES}
        selected={filters.strategies}
        onToggle={(v) => set({ strategies: toggleValue(filters.strategies, v) })}
        labelFor={labelFor}
      />
      {remoteAllowed && (
        <label className="flex items-center justify-between gap-3 border-y border-line py-4 text-sm text-ink-800">
          Include remote traders
          <input
            type="checkbox"
            className="size-4 accent-ink-900"
            checked={filters.includeRemote}
            onChange={(e) => set({ includeRemote: e.target.checked })}
          />
        </label>
      )}
      <Button variant="ghost" size="sm" onClick={() => onChange({ ...DEFAULT_FILTERS, radiusMiles: filters.radiusMiles })}>
        Reset filters
      </Button>
    </div>
  );
}
