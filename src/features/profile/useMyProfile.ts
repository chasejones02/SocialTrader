import { useEffect, useState } from 'react';
import { getMyProfile } from './api';
import type { Profile } from './types';

export type MyProfileState =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'ready'; profile: Profile | null };

export function useMyProfile(userId: string): MyProfileState {
  const [state, setState] = useState<MyProfileState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    void getMyProfile(userId).then((result) => {
      if (!active) return;
      setState(result.ok ? { status: 'ready', profile: result.data } : { status: 'error', error: result.error });
    });
    return () => {
      active = false;
    };
  }, [userId]);

  return state;
}
