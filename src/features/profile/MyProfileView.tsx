import { SignOutButton } from '@/features/auth/SignOutButton';
import { TraderProfileView } from '@/features/discovery/TraderProfileView';
import { labelFor } from './constants';
import { useMyProfileContext } from './profile-context';

/** The signed-in user's own profile, as others would roughly see it. */
export function MyProfileView() {
  const profile = useMyProfileContext();
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <TraderProfileView
        trader={{ ...profile, distanceBand: null, isRemote: false }}
        actions={<p className="text-sm text-ink-500">Profile editing is coming soon.</p>}
      />
      <section className="border border-line bg-surface px-6 py-8 sm:px-10">
        <h2 className="font-display text-xl font-bold tracking-display text-ink-950">Privacy</h2>
        <p className="mt-2 text-sm text-ink-700">
          Location: <strong>{labelFor(profile.locationVisibility)}</strong>
        </p>
        <p className="mt-1 text-sm text-ink-700">
          Remote matches: <strong>{profile.openToRemote ? 'On' : 'Off'}</strong>
        </p>
        <div className="mt-5">
          <SignOutButton />
        </div>
      </section>
    </div>
  );
}
