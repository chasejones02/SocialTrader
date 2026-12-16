import { beforeEach, describe, expect, it, vi } from 'vitest';
import { profileRow, validInput } from './fixtures';

const db = vi.hoisted(() => {
  const maybeSingle = vi.fn();
  const single = vi.fn();
  const eq = vi.fn(() => ({ maybeSingle }));
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select }));
  const rpc = vi.fn(() => ({ single }));
  return { maybeSingle, single, eq, select, from, rpc };
});
vi.mock('@/lib/supabase', () => ({ getSupabase: () => ({ from: db.from, rpc: db.rpc }) }));

const { getMyProfile, saveOnboardingProfile, toProfile, toSaveProfileArgs } = await import('./api');

beforeEach(() => vi.clearAllMocks());

describe('toProfile', () => {
  it('maps snake_case rows to camelCase', () => {
    expect(toProfile(profileRow)).toMatchObject({ displayName: 'Sam Trader', cityLabel: 'Austin, TX', openToRemote: true });
  });
});

describe('toSaveProfileArgs', () => {
  it('fuzzes coordinates before sending', () => {
    const args = toSaveProfileArgs(validInput);
    expect(args.p_lat).toBe(30.26);
    expect(args.p_lng).toBe(-97.74);
  });

  it('drops coordinates when visibility is hidden', () => {
    const args = toSaveProfileArgs({ ...validInput, locationVisibility: 'hidden' });
    expect(args.p_lat).toBeNull();
    expect(args.p_lng).toBeNull();
  });
});

describe('getMyProfile', () => {
  it('returns the mapped profile', async () => {
    db.maybeSingle.mockResolvedValue({ data: profileRow, error: null });
    const result = await getMyProfile('user-1');
    expect(db.from).toHaveBeenCalledWith('profiles');
    expect(db.eq).toHaveBeenCalledWith('id', 'user-1');
    expect(result).toEqual({ ok: true, data: toProfile(profileRow) });
  });

  it('returns null when no profile exists', async () => {
    db.maybeSingle.mockResolvedValue({ data: null, error: null });
    expect(await getMyProfile('user-1')).toEqual({ ok: true, data: null });
  });

  it('returns the error', async () => {
    db.maybeSingle.mockResolvedValue({ data: null, error: { message: 'permission denied' } });
    expect(await getMyProfile('user-1')).toEqual({ ok: false, error: 'permission denied' });
  });
});

describe('saveOnboardingProfile', () => {
  it('calls the RPC and returns the saved profile', async () => {
    db.single.mockResolvedValue({ data: profileRow, error: null });
    const result = await saveOnboardingProfile(validInput);
    expect(db.rpc).toHaveBeenCalledWith('save_onboarding_profile', toSaveProfileArgs(validInput));
    expect(result.ok).toBe(true);
  });

  it('returns the database error', async () => {
    db.single.mockResolvedValue({ data: null, error: { message: 'violates check constraint' } });
    expect(await saveOnboardingProfile(validInput)).toEqual({ ok: false, error: 'violates check constraint' });
  });

  it('errors when no row comes back', async () => {
    db.single.mockResolvedValue({ data: null, error: null });
    expect((await saveOnboardingProfile(validInput)).ok).toBe(false);
  });
});
