import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ signOut: vi.fn() }));
vi.mock('./api', () => api);
const { SignOutButton } = await import('./SignOutButton');

function renderButton() {
  render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route path="/profile" element={<SignOutButton />} />
        <Route path="/" element={<p>home</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => vi.clearAllMocks());

describe('SignOutButton', () => {
  it('signs out and goes home', async () => {
    api.signOut.mockResolvedValue({ ok: true, data: null });
    renderButton();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByText('home')).toBeInTheDocument();
  });

  it('shows an error when sign out fails', async () => {
    api.signOut.mockResolvedValue({ ok: false, error: 'network' });
    renderButton();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('network');
  });
});
