import type { ReactNode } from 'react';

export function EmptyState({ title, body, actions }: { title: string; body: string; actions?: ReactNode }) {
  return (
    <div className="border border-dashed border-line-strong px-6 py-14 text-center">
      <h2 className="font-display text-2xl font-bold tracking-display text-ink-900">{title}</h2>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-500">{body}</p>
      {actions && <div className="mt-7 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
