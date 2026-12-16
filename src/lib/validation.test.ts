import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { toFieldErrors } from './validation';

const schema = z.object({ name: z.string().min(2, 'Too short'), age: z.number().min(18, 'Too young') });

describe('toFieldErrors', () => {
  it('maps the first message per field', () => {
    const result = schema.safeParse({ name: 'a', age: 3 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(toFieldErrors(result.error)).toEqual({ name: 'Too short', age: 'Too young' });
    }
  });

  it('returns an empty object when issues are empty', () => {
    expect(toFieldErrors(new z.ZodError([]))).toEqual({});
  });
});
