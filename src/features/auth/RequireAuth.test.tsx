import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { Session } from '@supabase/supabase-js';
import { AuthContext, type AuthState } from './auth-context';
import { RequireAuth } from './RequireAuth';

function renderAt(state: AuthState) {
  return render(
    <AuthContext.Provider value={state}>
      <MemoryRouter initialEntries={['/private']}>
        <Routes>
          <Route path="/auth" element={<p>auth page</p>} />
          <Route element={<RequireAuth />}>
            <Route path="/private" element={<p>secret</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('RequireAuth', () => {
  it('renders children when authenticated', () => {
    renderAt({ status: 'authenticated', session: {} as Session });
    expect(screen.getByText('secret')).toBeInTheDocument();
  });

  it('redirects anonymous users to /auth', () => {
    renderAt({ status: 'anonymous', session: null });
    expect(screen.getByText('auth page')).toBeInTheDocument();
  });

  it('shows a loading state while resolving', () => {
    renderAt({ status: 'loading', session: null });
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });
});
