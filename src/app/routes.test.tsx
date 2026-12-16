import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AuthContext, type AuthState } from '@/features/auth/auth-context';
import { routes } from './routes';

function renderAt(path: string, auth: AuthState = { status: 'anonymous', session: null }) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <AuthContext.Provider value={auth}>
      <RouterProvider router={router} />
    </AuthContext.Provider>,
  );
  return router;
}

describe('routes', () => {
  it('renders the landing page at /', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Find your trading people.' })).toBeInTheDocument();
  });

  it('sends anonymous users from /app to /auth', () => {
    const router = renderAt('/app');
    expect(router.state.location.pathname).toBe('/auth');
  });

  it('renders not found for unknown paths', () => {
    renderAt('/nope');
    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });
});
