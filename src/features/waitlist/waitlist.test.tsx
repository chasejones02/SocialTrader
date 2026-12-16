import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { waitlistSchema } from './schemas';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase', () => ({ getSupabase: () => ({ rpc }) }));

const { joinWaitlist } = await import('./api');
const { WaitlistForm } = await import('./WaitlistForm');

beforeEach(() => rpc.mockReset());

describe('waitlistSchema', () => {
  it('normalises valid input', () => {
    expect(waitlistSchema.parse({ email: ' Me@X.com ', cityLabel: ' Austin ' })).toEqual({ email: 'me@x.com', cityLabel: 'Austin' });
  });
  it('rejects bad email and missing city', () => {
    const result = waitlistSchema.safeParse({ email: 'nope', cityLabel: '' });
    expect(result.success).toBe(false);
  });
});

describe('joinWaitlist', () => {
  it('calls the RPC', async () => {
    rpc.mockResolvedValue({ error: null });
    expect(await joinWaitlist({ email: 'a@b.co', cityLabel: 'Austin' })).toEqual({ ok: true, data: null });
    expect(rpc).toHaveBeenCalledWith('join_waitlist', { p_email: 'a@b.co', p_city_label: 'Austin' });
  });
  it('returns a generic error', async () => {
    rpc.mockResolvedValue({ error: { message: 'internal detail' } });
    const result = await joinWaitlist({ email: 'a@b.co', cityLabel: 'Austin' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).not.toMatch(/internal/);
  });
});

describe('WaitlistForm', () => {
  it('validates before submitting', async () => {
    render(<WaitlistForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Join the waitlist' }));
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Enter your city')).toBeInTheDocument();
    expect(rpc).not.toHaveBeenCalled();
  });

  it('confirms after joining', async () => {
    rpc.mockResolvedValue({ error: null });
    render(<WaitlistForm />);
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('City'), 'Austin, TX');
    await userEvent.click(screen.getByRole('button', { name: 'Join the waitlist' }));
    expect(await screen.findByRole('status')).toHaveTextContent("You're on the list for Austin, TX");
  });

  it('shows an error when joining fails', async () => {
    rpc.mockResolvedValue({ error: { message: 'x' } });
    render(<WaitlistForm />);
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('City'), 'Austin');
    await userEvent.click(screen.getByRole('button', { name: 'Join the waitlist' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/try again/);
  });
});
