import { GlobeIcon, PinIcon } from '@/components/ui/icons';
import type { DistanceBand } from '@/lib/location';

/** "<5 mi · Austin, TX" / "Austin, TX" / "Remote · Denver, CO". Never exact. */
export function LocationLine({ cityLabel, distanceBand, isRemote }: { cityLabel: string; distanceBand: DistanceBand | null; isRemote: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-ink-500">
      {isRemote ? <GlobeIcon className="size-4 text-ink-400" /> : <PinIcon className="size-4 text-ink-400" />}
      {isRemote ? (
        <>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-700">Remote</span>
          <span aria-hidden="true">·</span>
        </>
      ) : (
        distanceBand && (
          <>
            <span className="font-mono text-[11px] text-ink-900">{distanceBand}</span>
            <span aria-hidden="true">·</span>
          </>
        )
      )}
      {cityLabel}
    </span>
  );
}
