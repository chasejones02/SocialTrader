import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { PinIcon } from '@/components/ui/icons';
import { cx } from '@/lib/cx';
import { fuzzCoordinates, type Coordinates } from '@/lib/location';
import { labelFor, LOCATION_VISIBILITY, type LocationVisibility } from './constants';
import { requestBrowserLocation } from './geolocation';

type Props = {
  visibility: LocationVisibility;
  onVisibilityChange: (value: LocationVisibility) => void;
  onCoordinates: (coords: Coordinates) => void;
  error?: string;
};

/** Location privacy radio cards + "use my approximate location". Exact coords never enter state. */
export function LocationPrivacyFields({ visibility, onVisibilityChange, onCoordinates, error }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [captured, setCaptured] = useState(false);

  async function handleUseLocation() {
    setMessage('Locating…');
    const result = await requestBrowserLocation();
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    onCoordinates(fuzzCoordinates(result.data));
    setCaptured(true);
    setMessage('Approximate location captured (~2 km precision).');
  }

  return (
    <fieldset className="space-y-3">
      <legend className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-600">Location privacy</legend>
      <p className="text-sm text-ink-500">Nobody ever sees your exact location. Others only see a distance band like "&lt;10 mi".</p>
      <div className="grid gap-2">
        {LOCATION_VISIBILITY.map((v) => (
          <label
            key={v}
            className={cx(
              'flex cursor-pointer items-center gap-3 border p-4 text-sm transition-colors',
              visibility === v ? 'border-ink-950 bg-surface text-ink-950' : 'border-line-strong text-ink-700 hover:border-ink-500',
            )}
          >
            <input
              type="radio"
              name="locationVisibility"
              value={v}
              checked={visibility === v}
              onChange={() => onVisibilityChange(v)}
              className="size-4 accent-ink-900"
            />
            {labelFor(v)}
          </label>
        ))}
      </div>
      {visibility !== 'hidden' && (
        <div className="flex flex-wrap items-center gap-3">
          <Button variant={captured ? 'secondary' : 'primary'} size="sm" onClick={handleUseLocation}>
            <PinIcon className="size-4" />
            Use my approximate location
          </Button>
          {message && <p className="text-sm text-ink-500">{message}</p>}
        </div>
      )}
      {error && <p className="text-sm text-danger-600">{error}</p>}
    </fieldset>
  );
}
