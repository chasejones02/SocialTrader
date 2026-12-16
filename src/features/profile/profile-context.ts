import { createContext, useContext } from 'react';
import type { Profile } from './types';

/** The signed-in user's onboarded profile. Provided by <RequireProfile>. */
export const MyProfileContext = createContext<Profile | null>(null);

export function useMyProfileContext(): Profile {
  const profile = useContext(MyProfileContext);
  if (!profile) throw new Error('useMyProfileContext must be used inside <RequireProfile>');
  return profile;
}
