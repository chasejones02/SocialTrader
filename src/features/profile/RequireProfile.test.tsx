import type { Session } from '@supabase/supabase-js';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '@/features/auth/auth-context';
import { profileRow } from './fixtures';

const api = vi.hoisted(() => ({ getMyProfile: vi.fn() }));
vi.mock('./api', () => api);

const { toProfile } = await vi.importActual<typeof import('./api')>('./api');
const { RequireProfile } = await import('./RequireProfile');

const authed: AuthState = { status: 'authenticated', session: { user: { id: 'user-1' } } as Session };

function renderGuard(state: AuthState = authed) {
  return render(
    <AuthContext.Provider value={state}>
      <MemoryRouter initialEntries={['/app']}>
        <Routes>
          <Route path="/auth" element={<p>auth page</p>} />
          <Route path="/onboarding" element={<p>onboarding page</p>} />
          <Route element={<RequireProfile />}>
            <Route path="/app" element={<p>app home</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

beforeEach(() => vi.clearAllMocks());

describe('RequireProfile', () => {
  it('renders the app when the profile is onboarded', async () => {
    api.getMyProfile.mockResolvedValue({ ok: true, data: toProfile(profileRow) });
    renderGuard();
    expect(await screen.findByText('app home')).toBeInTheDocument();
    expect(api.getMyProfile).toHaveBeenCalledWith('user-1');
  });

  it('redirects to onboarding when there is no profile', async () => {
    api.getMyProfile.mockResolvedValue({ ok: true, data: null });
    renderGuard();
    expect(await screen.findByText('onboarding page')).toBeInTheDocument();
  });

  it('shows an error when loading fails', async () => {
    api.getMyProfile.mockResolvedValue({ ok: false, error: 'network down' });
    renderGuard();
    expect(await screen.findByRole('alert')).toHaveTextContent('network down');
  });

  it('redirects anonymous users to /auth', () => {
    renderGuard({ status: 'anonymous', session: null });
    expect(screen.getByText('auth page')).toBeInTheDocument();
  });
});
