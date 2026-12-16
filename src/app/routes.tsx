import { Navigate, type RouteObject } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { RequireProfile } from '@/features/profile/RequireProfile';
import { AuthPage } from '@/pages/AuthPage';
import { DiscoverPage } from '@/pages/DiscoverPage';
import { LandingPage } from '@/pages/LandingPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { TraderPage } from '@/pages/TraderPage';

/** Single source of truth for URLs. Pages stay thin; logic lives in features/. */
export const routes: RouteObject[] = [
  { path: '/', element: <LandingPage /> },
  { path: '/auth', element: <AuthPage /> },
  {
    element: <RequireAuth />,
    children: [
      { path: '/onboarding', element: <OnboardingPage /> },
      {
        element: <RequireProfile />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/discover', element: <DiscoverPage /> },
              { path: '/traders/:id', element: <TraderPage /> },
              { path: '/profile', element: <ProfilePage /> },
              { path: '/app', element: <Navigate to="/discover" replace /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
];
