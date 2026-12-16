import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppShell } from './AppShell';
import { CenteredShell } from './CenteredShell';

describe('AppShell', () => {
  it('renders desktop and mobile nav with the active route', () => {
    render(
      <MemoryRouter initialEntries={['/discover']}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/discover" element={<p>discover content</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('discover content')).toBeInTheDocument();
    const desktop = screen.getByRole('navigation', { name: 'Primary' });
    expect(desktop.querySelector('a[aria-current="page"]')).toHaveTextContent('Discover');
    expect(screen.getByRole('navigation', { name: 'Primary mobile' })).toBeInTheDocument();
  });
});

describe('CenteredShell', () => {
  it('renders children with a home link', () => {
    render(<MemoryRouter><CenteredShell width="lg"><p>form</p></CenteredShell></MemoryRouter>);
    expect(screen.getByText('form')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'SocialTrader home' })).toHaveAttribute('href', '/');
  });
});
