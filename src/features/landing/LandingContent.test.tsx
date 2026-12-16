import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/features/waitlist/api', () => ({ joinWaitlist: vi.fn() }));
const { LandingContent } = await import('./LandingContent');

describe('LandingContent', () => {
  it('renders the value proposition, CTAs, privacy and waitlist', () => {
    render(<MemoryRouter><LandingContent /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Find your trading people.');
    expect(screen.getByRole('link', { name: /Find traders near me/ })).toHaveAttribute('href', '/auth');
    expect(screen.getByRole('heading', { name: /Never close enough to find/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Join the waitlist' })).toBeInTheDocument();
    expect(screen.getByText(/Nothing on SocialTrader is financial advice/)).toBeInTheDocument();
  });
});
