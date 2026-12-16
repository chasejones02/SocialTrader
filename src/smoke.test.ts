import { describe, expect, it } from 'vitest';

describe('environment smoke test', () => {
  it('runs vitest with a DOM', () => {
    const el = document.createElement('div');
    el.textContent = 'SocialTrader';
    expect(el).toHaveTextContent('SocialTrader');
  });
});
