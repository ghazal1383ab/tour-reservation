import { money } from '../lib/format';

export interface ChartDatum {
  label: string;
  value: number;
  hint?: string;
}

/**
 * Lightweight, dependency-free horizontal bar chart.
 * Values are rendered as text as well, so the data stays accessible
 * without relying on colour alone.
 */
export default function BarChart({
  data,
  emptyLabel = 'No data yet',
}: {
  data: ChartDatum[];
  emptyLabel?: string;
}) {
  if (data.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-ink/15 px-4 py-8 text-center text-sm text-ink/50">
        {emptyLabel}
      </p>
    );
  }

  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <figure className="space-y-3">
      <ul className="space-y-3">
        {data.map((item) => {
          const pct = Math.max(2, Math.round((item.value / max) * 100));
          return (
            <li key={item.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
              <div className="flex min-w-0 items-baseline justify-between gap-2">
                <span className="truncate text-sm font-medium text-ink" title={item.label}>
                  {item.label}
                </span>
                <span className="shrink-0 text-xs text-ink/50">{item.hint}</span>
              </div>
              <span className="text-sm font-semibold tabular-nums text-ink">{money(item.value)}</span>
              <div className="col-span-2 h-2.5 w-full overflow-hidden rounded-full bg-ink/8">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <figcaption className="sr-only">
        Bar chart of values: {data.map((item) => `${item.label} ${money(item.value)}`).join(', ')}
      </figcaption>
    </figure>
  );
}
