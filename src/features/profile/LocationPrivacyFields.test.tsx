import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const geo = vi.hoisted(() => ({ requestBrowserLocation: vi.fn() }));
vi.mock('./geolocation', () => geo);
const { LocationPrivacyFields } = await import('./LocationPrivacyFields');

describe('LocationPrivacyFields', () => {
  it('emits fuzzed coordinates, never exact ones', async () => {
    geo.requestBrowserLocation.mockResolvedValue({ ok: true, data: { lat: 40.7128, lng: -74.006 } });
    const onCoordinates = vi.fn();
    render(<LocationPrivacyFields visibility="approximate" onVisibilityChange={vi.fn()} onCoordinates={onCoordinates} />);
    await userEvent.click(screen.getByRole('button', { name: /Use my approximate location/ }));
    expect(onCoordinates).toHaveBeenCalledWith({ lat: 40.72, lng: -74 });
  });

  it('changes visibility and hides the location button when hidden', async () => {
    const onVisibilityChange = vi.fn();
    const { rerender } = render(<LocationPrivacyFields visibility="approximate" onVisibilityChange={onVisibilityChange} onCoordinates={vi.fn()} error="Share your location" />);
    expect(screen.getByText('Share your location')).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText(/Hide my location/));
    expect(onVisibilityChange).toHaveBeenCalledWith('hidden');
    rerender(<LocationPrivacyFields visibility="hidden" onVisibilityChange={onVisibilityChange} onCoordinates={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /Use my approximate location/ })).not.toBeInTheDocument();
  });
});
