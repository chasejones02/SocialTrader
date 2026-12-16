import { cx } from '@/lib/cx';

type ChipGroupProps<T extends string> = {
  legend: string;
  options: readonly T[];
  selected: readonly T[];
  onToggle: (value: T) => void;
  labelFor: (value: T) => string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md';
};

/** Multi-select rendered as toggle chips. Each chip is a real checkbox (accessible by label). */
export function ChipGroup<T extends string>({ legend, options, selected, onToggle, labelFor, error, hint, size = 'md' }: ChipGroupProps<T>) {
  return (
    <fieldset>
      <legend className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-600">{legend}</legend>
      {hint && <p className="mt-0.5 text-sm text-ink-500">{hint}</p>}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((value) => {
          const checked = selected.includes(value);
          return (
            <label
              key={value}
              className={cx(
                'cursor-pointer select-none rounded-full border transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink-900',
                size === 'sm' ? 'px-3 py-1 text-[13px]' : 'px-3.5 py-1.5 text-sm',
                checked
                  ? 'border-ink-900 bg-ink-900 text-paper'
                  : 'border-line-strong bg-transparent text-ink-700 hover:border-ink-900',
              )}
            >
              <input type="checkbox" className="sr-only" checked={checked} onChange={() => onToggle(value)} />
              {labelFor(value)}
            </label>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-sm text-danger-600">{error}</p>}
    </fieldset>
  );
}
