/** Shown whenever discovery is fed by MOCK_TRADERS, so demo data is never mistaken for real people. */
export function DemoDataBanner() {
  return (
    <div role="note" className="flex items-start gap-4 border border-dashed border-ink-400 bg-surface px-4 py-3 text-sm text-ink-600">
      <span className="mt-px bg-ink-950 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper">Demo</span>
      <span>
        These traders are <strong className="text-ink-950">fictional sample data</strong> for development. Set{' '}
        <code className="font-mono text-xs text-ink-950">VITE_DATA_SOURCE=supabase</code> to use real profiles.
      </span>
    </div>
  );
}
