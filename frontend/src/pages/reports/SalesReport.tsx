import { Link } from 'react-router-dom';
import { ArrowUpRight, BarChart3, Trophy } from 'lucide-react';
import { Alert, Card, ErrorState, PageHeader, Skeleton, buttonClass } from '../../components/ui';
import ReportTabs from '../../components/ReportTabs';
import BarChart from '../../components/BarChart';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { money, pluralize } from '../../lib/format';
import type { SaleRow } from '../../types';

export default function SalesReport() {
  const { data, loading, error, reload } = useAsync<SaleRow[]>(() => api.sales(), []);
  const rows = data ?? [];
  const top = rows[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reports"
        title="Tour sales"
        description="Confirmed reservations with completed payments, ranked from the highest sales amount to the lowest."
      />

      <ReportTabs />

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-40" />
        </div>
      ) : rows.length === 0 ? (
        <Alert tone="info" title="No completed sales yet">
          Sales appear once a reservation is confirmed with a completed payment. Book a tour to see the report
          populate.
        </Alert>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">Total sales</p>
              <p className="mt-2 font-display text-3xl leading-none text-ink">
                {money(rows.reduce((sum, row) => sum + Number(row.total_sales), 0))}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">People booked</p>
              <p className="mt-2 font-display text-3xl leading-none text-ink">
                {rows.reduce((sum, row) => sum + Number(row.people_booked), 0)}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">Top tour</p>
              <p className="mt-2 truncate font-display text-xl leading-tight text-ink" title={top?.tour_name}>
                {top?.tour_name}
              </p>
              <p className="mt-1 text-xs text-ink/50">{money(top?.total_sales)} in sales</p>
            </Card>
          </div>

          <Card className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-xl text-ink">
              <BarChart3 className="size-5 text-brand-600" aria-hidden="true" />
              Sales by tour
            </h2>
            <div className="mt-4">
              <BarChart
                data={rows.map((row) => ({
                  label: row.tour_name,
                  value: Number(row.total_sales),
                  hint: `${row.people_booked} ${pluralize(row.people_booked, 'person', 'people')}`,
                }))}
              />
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
              <h2 className="font-display text-xl text-ink">All tours</h2>
              <span className="text-xs text-ink/50">Sorted by total sales · highest first</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <caption className="sr-only">
                  Tour sales sorted from the highest total sales amount to the lowest
                </caption>
                <thead>
                  <tr className="bg-paper-dark/60 text-xs uppercase tracking-wide text-ink/50">
                    <th scope="col" className="px-5 py-3 font-semibold">
                      #
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Tour
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Destination
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      Reservations
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      People
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      Total sales
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/8">
                  {rows.map((row, index) => (
                    <tr
                      key={row.tour_id}
                      className={index === 0 ? 'bg-sand-100/50' : 'transition-colors hover:bg-paper/70'}
                    >
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-ink/50">
                          {index === 0 ? (
                            <Trophy className="size-4 text-sand-600" aria-label="Highest sales" />
                          ) : (
                            index + 1
                          )}
                        </span>
                      </td>
                      <th scope="row" className="px-5 py-3.5 font-medium text-ink">
                        <Link
                          to={`/tours/${row.tour_id}`}
                          className="inline-flex items-center gap-1 rounded hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                        >
                          {row.tour_name}
                          <ArrowUpRight className="size-3.5 text-brand-600" aria-hidden="true" />
                        </Link>
                      </th>
                      <td className="px-5 py-3.5 text-ink/65">{row.destination}</td>
                      <td className="px-5 py-3.5 text-right tabular-nums text-ink/75">{row.reservation_count}</td>
                      <td className="px-5 py-3.5 text-right tabular-nums text-ink/75">{row.people_booked}</td>
                      <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-ink">
                        {money(row.total_sales)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="flex flex-wrap gap-2">
            <Link to="/reports/best-selling" className={buttonClass('secondary', 'sm')}>
              Best-selling tour
            </Link>
            <Link to="/reports/reservations-per-tour" className={buttonClass('secondary', 'sm')}>
              Reservations per tour
            </Link>
            <Link to="/reports/revenue" className={buttonClass('ghost', 'sm')}>
              Revenue total
            </Link>
          </div>
        </>
      )}
    </div>
  );
}