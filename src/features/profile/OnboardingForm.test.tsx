import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { profileRow } from './fixtures';

const api = vi.hoisted(() => ({ saveOnboardingProfile: vi.fn() }));
const geo = vi.hoisted(() => ({ requestBrowserLocation: vi.fn() }));
vi.mock('./api', () => api);
vi.mock('./geolocation', () => geo);

const { OnboardingForm } = await import('./OnboardingForm');

beforeEach(() => vi.clearAllMocks());

async function fillRequired() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Display name'), 'Sam Trader');
  await user.type(screen.getByLabelText('City'), 'Austin, TX');
  await user.selectOptions(screen.getByLabelText('Experience'), 'intermediate');
  await user.click(screen.getByLabelText('Stocks'));
  await user.click(screen.getByLabelText('Swing trading'));
  await user.click(screen.getByLabelText('Find an accountability partner'));
  return user;
}

describe('OnboardingForm', () => {
  it('shows validation errors and does not save', async () => {
    render(<OnboardingForm onSaved={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(screen.getByText('Enter your city')).toBeInTheDocument();
    expect(screen.getByText('Pick at least one market')).toBeInTheDocument();
    expect(api.saveOnboardingProfile).not.toHaveBeenCalled();
  });

  it('saves with a fuzzed location and calls onSaved', async () => {
    geo.requestBrowserLocation.mockResolvedValue({ ok: true, data: { lat: 30.2672, lng: -97.7431 } });
    api.saveOnboardingProfile.mockResolvedValue({ ok: true, data: { id: 'user-1' } });
    const onSaved = vi.fn();
    render(<OnboardingForm onSaved={onSaved} />);
    const user = await fillRequired();
    await user.click(screen.getByRole('button', { name: 'Use my approximate location' }));
    expect(await screen.findByText(/Approximate location captured/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save profile' }));

    expect(api.saveOnboardingProfile).toHaveBeenCalledWith(
      expect.objectContaining({
        displayName: 'Sam Trader',
        markets: ['stocks'],
        coordinates: { lat: 30.26, lng: -97.74 },
      }),
    );
    expect(onSaved).toHaveBeenCalledWith({ id: 'user-1' });
  });

  it('saves without location when visibility is hidden', async () => {
    api.saveOnboardingProfile.mockResolvedValue({ ok: true, data: profileRow });
    render(<OnboardingForm onSaved={vi.fn()} />);
    const user = await fillRequired();
    await user.click(screen.getByLabelText(/Hide my location/));
    expect(screen.queryByRole('button', { name: 'Use my approximate location' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(api.saveOnboardingProfile).toHaveBeenCalledWith(
      expect.objectContaining({ locationVisibility: 'hidden', coordinates: null }),
    );
  });

  it('shows a location error when permission is denied', async () => {
    geo.requestBrowserLocation.mockResolvedValue({ ok: false, error: 'Location permission was denied.' });
    render(<OnboardingForm onSaved={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Use my approximate location' }));
    expect(await screen.findByText('Location permission was denied.')).toBeInTheDocument();
  });

  it('shows the server error when saving fails', async () => {
    api.saveOnboardingProfile.mockResolvedValue({ ok: false, error: 'violates check constraint' });
    const onSaved = vi.fn();
    render(<OnboardingForm onSaved={onSaved} />);
    const user = await fillRequired();
    await user.click(screen.getByLabelText(/Show my city only/));
    await user.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('violates check constraint');
    expect(onSaved).not.toHaveBeenCalled();
  });
});
