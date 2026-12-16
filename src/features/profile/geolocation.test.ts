import { describe, expect, it } from 'vitest';
import { requestBrowserLocation } from './geolocation';

function fakeGeo(impl: (ok: PositionCallback, fail: PositionErrorCallback) => void): Geolocation {
  return { getCurrentPosition: impl } as unknown as Geolocation;
}

describe('requestBrowserLocation', () => {
  it('resolves coordinates on success', async () => {
    const geo = fakeGeo((ok) => ok({ coords: { latitude: 1.5, longitude: 2.5 } } as GeolocationPosition));
    expect(await requestBrowserLocation(geo)).toEqual({ ok: true, data: { lat: 1.5, lng: 2.5 } });
  });

  it('explains a denied permission', async () => {
    const geo = fakeGeo((_ok, fail) => fail({ code: 1 } as GeolocationPositionError));
    expect(await requestBrowserLocation(geo)).toEqual({ ok: false, error: 'Location permission was denied.' });
  });

  it('handles other failures', async () => {
    const geo = fakeGeo((_ok, fail) => fail({ code: 3 } as GeolocationPositionError));
    expect((await requestBrowserLocation(geo)).ok).toBe(false);
  });

  it('handles browsers without geolocation', async () => {
    expect((await requestBrowserLocation(undefined)).ok).toBe(false);
  });
});
