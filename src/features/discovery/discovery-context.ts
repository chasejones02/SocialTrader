import { createContext, useContext } from 'react';
import { resolveDataSource } from '@/lib/env';
import { discoverySourceFor, type DiscoverySource } from './source';

/** Overridable in tests via <DiscoverySourceContext.Provider value={fake}>. */
export const DiscoverySourceContext = createContext<DiscoverySource>(
  discoverySourceFor(resolveDataSource(import.meta.env, import.meta.env.DEV)),
);

export function useDiscoverySource(): DiscoverySource {
  return useContext(DiscoverySourceContext);
}
