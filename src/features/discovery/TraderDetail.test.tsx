import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { err } from '@/lib/result';
import { fakeSource } from './fixtures';
import { renderDiscovery } from './test-utils';
import { TraderDetail } from './TraderDetail';

describe('TraderDetail', () => {
  it('shows the trader with a disabled connect action', async () => {
    renderDiscovery(<TraderDetail traderId="trader-1" radiusMiles={25} />);
    expect(await screen.findByRole('heading', { name: 'Maya Chen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Connect' })).toBeDisabled();
    expect(screen.getByRole('link', { name: /Back to discover/ })).toHaveAttribute('href', '/discover');
  });

  it('shows not found', async () => {
    renderDiscovery(<TraderDetail traderId="missing" radiusMiles={25} />);
    expect(await screen.findByText('Trader not found')).toBeInTheDocument();
  });

  it('shows errors', async () => {
    renderDiscovery(<TraderDetail traderId="x" radiusMiles={25} />, { source: fakeSource([], { getTrader: async () => err('nope') }) });
    expect(await screen.findByRole('alert')).toHaveTextContent('nope');
  });
});
