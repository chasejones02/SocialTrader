import { useMemo, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EchoText } from '@/components/ui/EchoText';
import { EmptyState } from '@/components/ui/EmptyState';
import { SlidersIcon } from '@/components/ui/icons';
import { Spinner } from '@/components/ui/Spinner';
import { useMyProfileContext } from '@/features/profile/profile-context';
import { cx } from '@/lib/cx';
import { RADIUS_OPTIONS } from './constants';
import { DemoDataBanner } from './DemoDataBanner';
import { useDiscoverySource } from './discovery-context';
import { FilterPanel, RadiusControl } from './FilterPanel';
import { activeFilterCount, DEFAULT_FILTERS } from './filters';
import { sharedInterests } from './scoring';
import { TraderCard } from './TraderCard';
import type { DiscoveryFilters, TraderMatch } from './types';
import { useDiscovery } from './useDiscovery';

function nextRadius(current: number) {
  return RADIUS_OPTIONS.find((r) => r > current);
}

export function DiscoveryView() {
  const viewer = useMyProfileContext();
  const source = useDiscoverySource();
  const remoteAllowed = viewer.openToRemote;
  const baseline: DiscoveryFilters = { ...DEFAULT_FILTERS, includeRemote: remoteAllowed };
  const [filters, setFilters] = useState<DiscoveryFilters>(baseline);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const state = useDiscovery(viewer, filters);

  const nearby = useMemo(() => state.items.filter((t) => !t.isRemote), [state.items]);
  const remote = useMemo(() => state.items.filter((t) => t.isRemote), [state.items]);
  const refinements = activeFilterCount(filters, baseline);
  const wider = nextRadius(filters.radiusMiles);
  const locationHidden = viewer.locationVisibility === 'hidden';

  const renderCards = (list: TraderMatch[], offset = 0) => (
    <div className="grid gap-4 md:grid-cols-2">
      {list.map((trader, i) => (
        <TraderCard
          key={trader.id}
          trader={trader}
          shared={sharedInterests(viewer, trader)}
          href={`/traders/${trader.id}?r=${filters.radiusMiles}`}
          index={i + offset}
        />
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div className="border-b border-line pb-8">
          <EchoText aria-hidden className="text-[clamp(2rem,10vw,8rem)] text-ink-950">
            Discover
          </EchoText>
          <h1 className="mt-6 font-display text-[clamp(1.5rem,3.2vw,2.4rem)] font-semibold leading-tight tracking-display text-ink-900">
            {locationHidden ? 'Traders like you' : (
              <>
                Traders near <span className="font-serif font-normal italic text-ink-500">{viewer.cityLabel}</span>
              </>
            )}
          </h1>
        </div>
        {source.kind === 'mock' && <DemoDataBanner />}
        <div className="flex flex-wrap items-center gap-3">
          {!locationHidden && (
            <RadiusControl value={filters.radiusMiles} onChange={(radiusMiles) => setFilters((f) => ({ ...f, radiusMiles }))} />
          )}
          <Button
            variant="secondary"
            size="sm"
            className="lg:hidden"
            aria-expanded={filtersOpen}
            aria-controls="discovery-filters"
            onClick={() => setFiltersOpen((o) => !o)}
          >
            <SlidersIcon className="size-4" />
            Filters{refinements > 0 ? ` (${refinements})` : ''}
          </Button>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
        <aside
          id="discovery-filters"
          aria-label="Filters"
          className={cx('lg:sticky lg:top-24 lg:block lg:self-start', filtersOpen ? 'block' : 'hidden')}
        >
          <FilterPanel filters={filters} onChange={setFilters} remoteAllowed={remoteAllowed} />
        </aside>

        <section aria-live="polite" className="min-w-0 space-y-8">
          {state.status === 'loading' && <Spinner label="Finding traders" />}
          {state.status === 'error' && <Alert tone="error">{state.error}</Alert>}

          {state.status === 'ready' && state.items.length === 0 && (
            <EmptyState
              title={locationHidden ? 'No matches yet' : `No traders within ${filters.radiusMiles} mi yet`}
              body="SocialTrader is growing city by city. Widen your search, loosen filters, or include remote traders."
              actions={
                <>
                  {wider && !locationHidden && (
                    <Button size="sm" onClick={() => setFilters((f) => ({ ...f, radiusMiles: wider }))}>
                      Widen to {wider} mi
                    </Button>
                  )}
                  {remoteAllowed && !filters.includeRemote && (
                    <Button size="sm" variant="secondary" onClick={() => setFilters((f) => ({ ...f, includeRemote: true }))}>
                      Include remote
                    </Button>
                  )}
                  {refinements > 0 && (
                    <Button size="sm" variant="ghost" onClick={() => setFilters({ ...baseline, radiusMiles: filters.radiusMiles })}>
                      Clear filters
                    </Button>
                  )}
                </>
              }
            />
          )}

          {state.status === 'ready' && nearby.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
                {nearby.length} within {filters.radiusMiles} mi
              </h2>
              {renderCards(nearby)}
            </div>
          )}

          {state.status === 'ready' && remote.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
                {nearby.length === 0 ? 'Remote matches' : 'Further afield · remote matches'}
              </h2>
              {renderCards(remote, nearby.length)}
            </div>
          )}

          {state.hasMore && (
            <div className="flex justify-center">
              <Button variant="secondary" onClick={state.loadMore} disabled={state.loadingMore}>
                {state.loadingMore ? 'Loading…' : 'Show more traders'}
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
