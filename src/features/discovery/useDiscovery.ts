import { useCallback, useEffect, useState } from 'react';
import type { Profile } from '@/features/profile/types';
import { useDiscoverySource } from './discovery-context';
import type { DiscoveryFilters, TraderMatch } from './types';

export type DiscoveryState = {
  status: 'loading' | 'ready' | 'error';
  items: TraderMatch[];
  hasMore: boolean;
  loadingMore: boolean;
  error: string | null;
  loadMore: () => void;
};

type Loaded = { key: string; items: TraderMatch[]; hasMore: boolean; page: number; error: string | null; failed: boolean };

/** Loads ranked traders for the filters; resets on filter change, appends on loadMore. */
export function useDiscovery(viewer: Profile, filters: DiscoveryFilters): DiscoveryState {
  const source = useDiscoverySource();
  const key = JSON.stringify(filters);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    let active = true;
    const requestFilters = JSON.parse(key) as DiscoveryFilters;
    void source.discover(viewer, requestFilters, 0).then((result) => {
      if (!active) return;
      setLoaded(
        result.ok
          ? { key, items: result.data.items, hasMore: result.data.hasMore, page: 0, error: null, failed: false }
          : { key, items: [], hasMore: false, page: 0, error: result.error, failed: true },
      );
    });
    return () => {
      active = false;
    };
  }, [source, viewer, key]);

  const current = loaded?.key === key ? loaded : null;

  const loadMore = useCallback(() => {
    if (!current) return;
    const next = current.page + 1;
    setLoadingMore(true);
    void source.discover(viewer, filters, next).then((result) => {
      setLoadingMore(false);
      setLoaded((prev) => {
        if (!prev || prev.key !== key) return prev;
        return result.ok
          ? { ...prev, items: [...prev.items, ...result.data.items], hasMore: result.data.hasMore, page: next }
          : { ...prev, error: result.error };
      });
    });
  }, [current, source, viewer, filters, key]);

  return {
    status: !current ? 'loading' : current.failed ? 'error' : 'ready',
    items: current?.items ?? [],
    hasMore: current?.hasMore ?? false,
    loadingMore,
    error: current?.error ?? null,
    loadMore,
  };
}
