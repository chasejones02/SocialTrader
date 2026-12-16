export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
      <span className="size-3.5 animate-spin rounded-full border-2 border-ink-200 border-t-ink-900" aria-hidden="true" />
      {label}…
    </div>
  );
}
