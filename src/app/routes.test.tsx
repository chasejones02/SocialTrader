import type { Session } from '@supabase/supabase-js';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '@/features/auth/auth-context';
import { toProfile } from '@/features/profile/api';
import { profileRow } from '@/features/profile/fixtures';

vi.mock('@/features/waitlist/api', () => ({ joinWaitlist: vi.fn() }));
vi.mock('@/features/profile/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/profile/api')>();
  return { ...actual, getMyProfile: vi.fn(async () => ({ ok: true, data: actual.toProfile(profileRow) })) };
});

const { routes } = await import('./routes');

function renderAt(path: string, auth: AuthState = { status: 'anonymous', session: null }) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <AuthContext.Provider value={auth}>
      <RouterProvider router={router} />
    </AuthContext.Provider>,
  );
  return router;
}

const authed: AuthState = { status: 'authenticated', session: { user: { id: 'user-1' } } as Session };

describe('routes', () => {
  it('renders the landing page at /', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Find your trading people.');
  });

  it('sends anonymous users from /discover to /auth', () => {
    const router = renderAt('/discover');
    expect(router.state.location.pathname).toBe('/auth');
  });

  it('redirects the legacy /app route to /discover for onboarded users', async () => {
    const router = renderAt('/app', authed);
    expect(await screen.findByRole('heading', { level: 1, name: /Traders near/ })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/discover');
  });

  it('renders the profile page inside the app shell', async () => {
    renderAt('/profile', authed);
    expect(await screen.findByRole('heading', { name: toProfile(profileRow).displayName })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
  });

  it('renders not found for unknown paths', () => {
    renderAt('/nope');
    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });
});
