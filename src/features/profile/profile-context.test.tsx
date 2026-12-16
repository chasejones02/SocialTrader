import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { toProfile } from './api';
import { profileRow } from './fixtures';
import { MyProfileContext, useMyProfileContext } from './profile-context';

describe('useMyProfileContext', () => {
  it('returns the provided profile', () => {
    const profile = toProfile(profileRow);
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MyProfileContext.Provider value={profile}>{children}</MyProfileContext.Provider>
    );
    expect(renderHook(() => useMyProfileContext(), { wrapper }).result.current).toBe(profile);
  });

  it('throws outside the provider', () => {
    expect(() => renderHook(() => useMyProfileContext())).toThrow(/RequireProfile/);
  });
});
