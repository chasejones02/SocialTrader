import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from './auth-context';

const api = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthChange: vi.fn(),
}));
vi.mock('./api', () => api);

const { AuthProvider } = await import('./AuthProvider');

function Status() {
  return <p>{useAuth().status}</p>;
}

beforeEach(() => {
  vi.clearAllMocks();
  api.onAuthChange.mockReturnValue(() => {});
});

describe('AuthProvider', () => {
  it('becomes authenticated when a session exists', async () => {
    api.getSession.mockResolvedValue({ ok: true, data: { access_token: 't' } });
    render(<AuthProvider><Status /></AuthProvider>);
    expect(await screen.findByText('authenticated')).toBeInTheDocument();
  });

  it('becomes anonymous when the session lookup fails', async () => {
    api.getSession.mockResolvedValue({ ok: false, error: 'boom' });
    render(<AuthProvider><Status /></AuthProvider>);
    expect(await screen.findByText('anonymous')).toBeInTheDocument();
  });

  it('unsubscribes on unmount', async () => {
    const unsubscribe = vi.fn();
    api.onAuthChange.mockReturnValue(unsubscribe);
    api.getSession.mockResolvedValue({ ok: true, data: null });
    const { unmount } = render(<AuthProvider><Status /></AuthProvider>);
    await screen.findByText('anonymous');
    unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });
});
