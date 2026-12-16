import { describe, expect, it } from 'vitest';
import { credentialsSchema } from './schemas';

describe('credentialsSchema', () => {
  it('accepts and normalises valid credentials', () => {
    const result = credentialsSchema.parse({ email: '  Trader@Example.com ', password: 'hunter22!' });
    expect(result.email).toBe('trader@example.com');
  });

  it('rejects an invalid email', () => {
    const result = credentialsSchema.safeParse({ email: 'nope', password: 'hunter22!' });
    expect(result.success).toBe(false);
  });

  it('rejects a short password', () => {
    const result = credentialsSchema.safeParse({ email: 'a@b.co', password: 'short' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.message).toMatch(/at least 8/);
  });
});
