import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ArrowLeftIcon } from '@/components/ui/icons';
import { Spinner } from '@/components/ui/Spinner';
import { useMyProfileContext } from '@/features/profile/profile-context';
import type { RadiusMiles } from './constants';
import { sharedInterests } from './scoring';
import { TraderProfileView } from './TraderProfileView';
import { useTrader } from './useTrader';

export function TraderDetail({ traderId, radiusMiles }: { traderId: string; radiusMiles: RadiusMiles }) {
  const viewer = useMyProfileContext();
  const state = useTrader(viewer, traderId, radiusMiles);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/discover" className="inline-flex items-center gap-2 text-sm text-ink-500 hover:text-ink-900">
        <ArrowLeftIcon className="size-4" /> Back to discover
      </Link>
      {state.status === 'loading' && <Spinner />}
      {state.status === 'error' && <Alert tone="error">{state.error}</Alert>}
      {state.status === 'ready' && !state.trader && (
        <EmptyState title="Trader not found" body="This profile doesn't exist or isn't visible to you." />
      )}
      {state.status === 'ready' && state.trader && (
        <TraderProfileView
          trader={state.trader}
          score={state.trader.matchScore}
          shared={sharedInterests(viewer, state.trader)}
          actions={
            <>
              <Button disabled aria-describedby="connect-soon">
                Connect
              </Button>
              <span id="connect-soon" className="text-sm text-ink-500">
                Connection requests are coming in the next release.
              </span>
            </>
          }
        />
      )}
    </div>
  );
}
