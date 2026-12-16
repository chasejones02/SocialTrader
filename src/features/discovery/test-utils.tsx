import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { MyProfileContext } from '@/features/profile/profile-context';
import type { Profile } from '@/features/profile/types';
import { DiscoverySourceContext } from './discovery-context';
import { fakeSource, viewer as defaultViewer } from './fixtures';
import type { DiscoverySource } from './source';

type Options = { source?: DiscoverySource; viewer?: Profile; path?: string; route?: string };

/** Renders with router + viewer profile + discovery source. */
export function renderDiscovery(ui: ReactElement, { source = fakeSource(), viewer = defaultViewer, path = '/', route = '/' }: Options = {}) {
  return render(
    <MyProfileContext.Provider value={viewer}>
      <DiscoverySourceContext.Provider value={source}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={route} element={ui} />
            <Route path="/traders/:id" element={<p>trader page</p>} />
            <Route path="/discover" element={<p>discover page</p>} />
          </Routes>
        </MemoryRouter>
      </DiscoverySourceContext.Provider>
    </MyProfileContext.Provider>,
  );
}
