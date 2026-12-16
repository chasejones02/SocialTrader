import { useEffect, useState } from 'react';
import type { Profile } from '@/features/profile/types';
import { useDiscoverySource } from './discovery-context';
import type { TraderMatch } from './types';

export type TraderState =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'ready'; trader: TraderMatch | null };

type Settled = { key: string; state: Exclude<TraderState, { status: 'loading' }> };

export function useTrader(viewer: Profile, id: string, radiusMiles: number): TraderState {
  const source = useDiscoverySource();
  const key = `${id}|${radiusMiles}`;
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    let active = true;
    void source.getTrader(viewer, id, radiusMiles).then((result) => {
      if (!active) return;
      setSettled({
        key,
        state: result.ok ? { status: 'ready', trader: result.data } : { status: 'error', error: result.error },
      });
    });
    return () => {
      active = false;
    };
  }, [source, viewer, id, radiusMiles, key]);

  // Anything not settled for the current key is still loading (no synchronous reset needed).
  return settled?.key === key ? settled.state : { status: 'loading' };
}
