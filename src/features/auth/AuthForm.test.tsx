import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ signIn: vi.fn(), signUp: vi.fn() }));
vi.mock('./api', () => api);

const { AuthForm } = await import('./AuthForm');

beforeEach(() => vi.clearAllMocks());

async function fill(email: string, password: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), password);
  return user;
}

describe('AuthForm', () => {
  it('shows validation errors and does not call the api', async () => {
    render(<AuthForm onSignedIn={vi.fn()} />);
    const user = await fill('bad', 'short');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText(/at least 8/)).toBeInTheDocument();
    expect(api.signIn).not.toHaveBeenCalled();
  });

  it('signs in and calls onSignedIn', async () => {
    api.signIn.mockResolvedValue({ ok: true, data: {} });
    const onSignedIn = vi.fn();
    render(<AuthForm onSignedIn={onSignedIn} />);
    const user = await fill('a@b.co', 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(api.signIn).toHaveBeenCalledWith({ email: 'a@b.co', password: 'password123' });
    expect(onSignedIn).toHaveBeenCalled();
  });

  it('shows the server error on failed sign in', async () => {
    api.signIn.mockResolvedValue({ ok: false, error: 'Email or password is incorrect.' });
    const onSignedIn = vi.fn();
    render(<AuthForm onSignedIn={onSignedIn} />);
    const user = await fill('a@b.co', 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('incorrect');
    expect(onSignedIn).not.toHaveBeenCalled();
  });

  it('signs up and asks to confirm email', async () => {
    api.signUp.mockResolvedValue({ ok: true, data: { needsEmailConfirmation: true } });
    render(<AuthForm initialMode="sign-up" onSignedIn={vi.fn()} />);
    const user = await fill('a@b.co', 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign up' }));
    expect(await screen.findByRole('status')).toHaveTextContent(/confirm/);
    expect(api.signUp).toHaveBeenCalledWith({ email: 'a@b.co', password: 'password123' }, `${window.location.origin}/onboarding`);
  });

  it('switches between modes', async () => {
    render(<AuthForm onSignedIn={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /create an account/i }));
    expect(screen.getByRole('heading')).toHaveTextContent('Create your account');
  });
});
