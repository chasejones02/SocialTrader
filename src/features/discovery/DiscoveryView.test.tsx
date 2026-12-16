import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { err, ok } from '@/lib/result';
import { DiscoveryView } from './DiscoveryView';
import { fakeSource, makeTrader, viewer } from './fixtures';
import { renderDiscovery } from './test-utils';

describe('DiscoveryView', () => {
  it('renders nearby and remote sections', async () => {
    const source = fakeSource([makeTrader(), makeTrader({ id: 'r1', displayName: 'Ravi Shah', isRemote: true, matchScore: 70 })]);
    renderDiscovery(<DiscoveryView />, { source });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Traders near Austin, TX');
    expect(await screen.findByText('1 within 25 mi')).toBeInTheDocument();
    expect(screen.getByText('Further afield · remote matches')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ravi Shah/ })).toHaveAttribute('href', '/traders/r1?r=25');
  });

  it('shows the demo banner only for mock data', async () => {
    renderDiscovery(<DiscoveryView />, { source: fakeSource([], { kind: 'mock' }) });
    expect(screen.getByRole('note')).toHaveTextContent(/fictional sample data/);
  });

  it('refetches when the radius changes and offers to widen when empty', async () => {
    const discover = vi.fn().mockResolvedValue(ok({ items: [], hasMore: false }));
    renderDiscovery(<DiscoveryView />, { source: fakeSource([], { discover }) });
    expect(await screen.findByText('No traders within 25 mi yet')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Widen to 50 mi' }));
    await waitFor(() => expect(discover).toHaveBeenLastCalledWith(viewer, expect.objectContaining({ radiusMiles: 50 }), 0));
  });

  it('shows errors from the source', async () => {
    renderDiscovery(<DiscoveryView />, { source: fakeSource([], { discover: async () => err('complete onboarding first') }) });
    expect(await screen.findByRole('alert')).toHaveTextContent('complete onboarding first');
  });

  it('loads more pages', async () => {
    const discover = vi
      .fn()
      .mockResolvedValueOnce(ok({ items: [makeTrader()], hasMore: true }))
      .mockResolvedValueOnce(ok({ items: [makeTrader({ id: 't2', displayName: 'Ben Adeyemi' })], hasMore: false }));
    renderDiscovery(<DiscoveryView />, { source: fakeSource([], { discover }) });
    await userEvent.click(await screen.findByRole('button', { name: 'Show more traders' }));
    expect(await screen.findByRole('link', { name: /Ben Adeyemi/ })).toBeInTheDocument();
    expect(discover).toHaveBeenLastCalledWith(viewer, expect.any(Object), 1);
    expect(screen.queryByRole('button', { name: 'Show more traders' })).not.toBeInTheDocument();
  });

  it('toggles the mobile filter panel', async () => {
    renderDiscovery(<DiscoveryView />);
    const toggle = screen.getByRole('button', { name: /Filters/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('adapts copy when the viewer hides their location', async () => {
    renderDiscovery(<DiscoveryView />, { viewer: { ...viewer, locationVisibility: 'hidden' } });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Traders like you');
    expect(screen.queryByLabelText('25 mi')).not.toBeInTheDocument();
  });
});
