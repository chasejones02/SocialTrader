import { describe, expect, it } from 'vitest';
import { err, ok } from './result';

describe('result helpers', () => {
  it('ok wraps data', () => {
    expect(ok(42)).toEqual({ ok: true, data: 42 });
  });

  it('err wraps an error message', () => {
    expect(err('boom')).toEqual({ ok: false, error: 'boom' });
  });
});
