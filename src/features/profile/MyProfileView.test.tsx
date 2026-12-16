import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { toProfile } from './api';
import { profileRow } from './fixtures';
import { MyProfileContext } from './profile-context';

vi.mock('@/features/auth/api', () => ({ signOut: vi.fn() }));
const { MyProfileView } = await import('./MyProfileView');

describe('MyProfileView', () => {
  it('shows the profile, privacy settings and sign out', () => {
    render(
      <MemoryRouter>
        <MyProfileContext.Provider value={toProfile(profileRow)}>
          <MyProfileView />
        </MyProfileContext.Provider>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Sam Trader' })).toBeInTheDocument();
    expect(screen.getByText(/Show approximate distance/)).toBeInTheDocument();
    expect(screen.getByText('On')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });
});
