import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { FilterPanel, RadiusControl } from './FilterPanel';
import { DEFAULT_FILTERS } from './filters';
import { makeTrader, viewer } from './fixtures';
import { LocationLine } from './LocationLine';
import { MatchScore } from './MatchScore';
import { sharedInterests } from './scoring';
import { TraderCard } from './TraderCard';
import { TraderProfileView } from './TraderProfileView';

describe('MatchScore', () => {
  it('labels and clamps the score', () => {
    render(<><MatchScore score={87.4} /><MatchScore score={140} size="lg" /></>);
    expect(screen.getByRole('img', { name: '87% match' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '100% match' })).toBeInTheDocument();
  });
});

describe('LocationLine', () => {
  it('shows a band and city for nearby traders', () => {
    render(<LocationLine cityLabel="Austin, TX" distanceBand="<5 mi" isRemote={false} />);
    expect(screen.getByText('<5 mi')).toBeInTheDocument();
    expect(screen.getByText(/Austin, TX/)).toBeInTheDocument();
  });
  it('shows remote and no band for remote traders', () => {
    render(<LocationLine cityLabel="Denver, CO" distanceBand="50+ mi" isRemote />);
    expect(screen.getByText('Remote')).toBeInTheDocument();
    expect(screen.queryByText('50+ mi')).not.toBeInTheDocument();
  });
  it('shows only the city when no band is available', () => {
    render(<LocationLine cityLabel="Austin, TX" distanceBand={null} isRemote={false} />);
    expect(screen.queryByText(/mi$/)).not.toBeInTheDocument();
  });
});

describe('TraderCard', () => {
  it('links to the profile and highlights shared markets', () => {
    const trader = makeTrader();
    render(<MemoryRouter><TraderCard trader={trader} shared={sharedInterests(viewer, trader)} href="/traders/trader-1" /></MemoryRouter>);
    const link = screen.getByRole('link', { name: 'Maya Chen, 88% match' });
    expect(link).toHaveAttribute('href', '/traders/trader-1');
    expect(screen.getByText('Stocks')).toHaveAttribute('data-shared', 'true');
    expect(screen.getByText('Crypto')).toHaveAttribute('data-shared', 'false');
    expect(screen.getByText(/Find an accountability partner/)).toBeInTheDocument();
  });
});

describe('RadiusControl', () => {
  it('selects a radius', async () => {
    const onChange = vi.fn();
    render(<RadiusControl value={25} onChange={onChange} />);
    expect(screen.getByLabelText('25 mi')).toBeChecked();
    await userEvent.click(screen.getByLabelText('5 mi'));
    expect(onChange).toHaveBeenCalledWith(5);
  });
});

describe('FilterPanel', () => {
  it('toggles filters and resets', async () => {
    const onChange = vi.fn();
    render(<FilterPanel filters={{ ...DEFAULT_FILTERS, radiusMiles: 10, markets: ['stocks'] }} onChange={onChange} remoteAllowed />);
    await userEvent.click(screen.getByLabelText('Options'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ markets: ['stocks', 'options'] }));
    await userEvent.click(screen.getByLabelText('Include remote traders'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ includeRemote: false }));
    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_FILTERS, radiusMiles: 10 });
  });

  it('hides the remote toggle when the viewer is not open to remote', () => {
    render(<FilterPanel filters={DEFAULT_FILTERS} onChange={vi.fn()} remoteAllowed={false} />);
    expect(screen.queryByLabelText('Include remote traders')).not.toBeInTheDocument();
  });
});

describe('TraderProfileView', () => {
  it('shows score, reasons, details and actions', () => {
    const trader = makeTrader();
    render(<TraderProfileView trader={trader} score={88} shared={sharedInterests(viewer, trader)} actions={<button>Connect</button>} />);
    expect(screen.getByRole('heading', { name: 'Maya Chen' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '88% match' })).toBeInTheDocument();
    expect(screen.getByText('You both trade Stocks')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Connect' })).toBeInTheDocument();
  });

  it('omits score and reasons when not provided', () => {
    render(<TraderProfileView trader={makeTrader()} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByText('Why you match')).not.toBeInTheDocument();
  });
});
