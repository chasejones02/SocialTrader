import type { Coordinates } from '@/lib/location';
import { err, ok, type Result } from '@/lib/result';

/** Asks the browser for the user's position. Caller is responsible for fuzzing. */
export function requestBrowserLocation(geo: Geolocation | undefined = navigator.geolocation): Promise<Result<Coordinates>> {
  if (!geo) return Promise.resolve(err('Location is not available in this browser.'));
  return new Promise((resolve) => {
    geo.getCurrentPosition(
      (pos) => resolve(ok({ lat: pos.coords.latitude, lng: pos.coords.longitude })),
      (e) =>
        resolve(
          err(e.code === 1 ? 'Location permission was denied.' : 'Could not determine your location.'),
        ),
      { enableHighAccuracy: false, maximumAge: 600_000, timeout: 10_000 },
    );
  });
}
