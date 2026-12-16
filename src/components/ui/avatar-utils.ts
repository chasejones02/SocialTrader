/** Monochrome avatar tones. Index chosen per user so colors stay stable. */
export const PALETTE = [
  'bg-ink-900 text-paper',
  'bg-ink-200 text-ink-950',
  'bg-surface text-ink-900 ring-1 ring-inset ring-ink-300',
  'bg-ink-600 text-paper',
  'bg-ink-100 text-ink-700',
  'bg-ink-400 text-ink-950',
];

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}

/** Stable palette index for a seed string (same user → same tone everywhere). */
export function paletteIndex(seed: string, size = PALETTE.length): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return hash % size;
}
