import { useEffect, useState, type ReactNode } from 'react';
import { getSession, onAuthChange } from './api';
import { AuthContext, toAuthState, type AuthState } from './auth-context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', session: null });

  useEffect(() => {
    let active = true;
    void getSession().then((result) => {
      if (active) setState(toAuthState(result.ok ? result.data : null));
    });
    const unsubscribe = onAuthChange((session) => setState(toAuthState(session)));
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
