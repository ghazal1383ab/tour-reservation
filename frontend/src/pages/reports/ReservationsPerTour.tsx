import { Link } from 'react-router-dom';
import { ArrowUpRight, PieChart } from 'lucide-react';
import { Alert, Card, ErrorState, PageHeader, Skeleton } from '../../components/ui';
import ReportTabs from '../../components/ReportTabs';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import type { ReservationsPerTourRow } from '../../types';

export default function ReservationsPerTour() {
  const { data, loading, error, reload } = useAsync<ReservationsPerTourRow[]>(
    () => api.reservationsPerTour(),
    [],
  );
  const rows = data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reports"
        title="Reservations per tour"
        description="Confirmed reservations, people booked, pending and cancelled counts plus remaining seats — sorted by confirmed reservations, highest first."
      />

      <ReportTabs />

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-72" />
        </div>
      ) : rows.length === 0 ? (
        <Alert tone="info" title="No tour data yet">
          Reservations per tour appear once departures exist in the catalogue.
        </Alert>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                label: 'Confirmed reservations',
                value: rows.reduce((sum, row) => sum + row.confirmed_reservations, 0),
              },
              { label: 'People booked', value: rows.reduce((sum, row) => sum + row.people_booked, 0) },
              {
                label: 'Seats still available',
                value: rows.reduce((sum, row) => sum + row.remaining_capacity, 0),
              },
            ].map((item) => (
              <Card key={item.label} className="p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">{item.label}</p>
                <p className="mt-2 font-display text-3xl leading-none text-ink">{item.value}</p>
              </Card>
            ))}
          </div>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
              <h2 className="flex items-center gap-2 font-display text-xl text-ink">
                <PieChart className="size-5 text-brand-600" aria-hidden="true" />
                Breakdown by departure
              </h2>
              <span className="hidden text-xs text-ink/50 sm:block">Confirmed ↓</span>
            </div>

            {/* Desktop / tablet table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[720px] text-left text-sm">
                <caption className="sr-only">
                  Reservations per tour with confirmed, pending and cancelled counts and remaining capacity
                </caption>
                <thead>
                  <tr className="bg-paper-dark/60 text-xs uppercase tracking-wide text-ink/50">
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Tour
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      Confirmed
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      People
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      Pending
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      Cancelled
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      Seats left
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/8">
                  {rows.map((row) => (
                    <tr key={row.tour_id} className="transition-colors hover:bg-paper/70">
                      <th scope="row" className="px-5 py-3.5 font-medium text-ink">
                        <Link
                          to={`/tours/${row.tour_id}`}
                          className="inline-flex items-center gap-1 rounded hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                        >
                          {row.tour_name}
                          <ArrowUpRight className="size-3.5 text-brand-600" aria-hidden="true" />
                        </Link>
                        <span className="mt-0.5 block text-xs font-normal text-ink/50">{row.destination}</span>
                      </th>
                      <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-ink">
                        {row.confirmed_reservations}
                      </td>
                      <td className="px-5 py-3.5 text-right tabular-nums text-ink/75">{row.people_booked}</td>
                      <td className="px-5 py-3.5 text-right tabular-nums text-amber-800">
                        {row.pending_reservations}
                      </td>
                      <td className="px-5 py-3.5 text-right tabular-nums text-rose-700">
                        {row.cancelled_reservations}
                      </td>
                      <td className="px-5 py-3.5 text-right tabular-nums text-ink/75">
                        {row.remaining_capacity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-ink/8 md:hidden">
              {rows.map((row) => (
                <li key={row.tour_id} className="p-4">
                  <Link
                    to={`/tours/${row.tour_id}`}
                    className="flex items-center justify-between gap-2 text-sm font-semibold text-ink"
                  >
                    {row.tour_name}
                    <ArrowUpRight className="size-4 shrink-0 text-brand-600" aria-hidden="true" />
                  </Link>
                  <p className="mt-0.5 text-xs text-ink/50">{row.destination}</p>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: 'Confirmed', value: row.confirmed_reservations, tone: 'text-ink' },
                      { label: 'People', value: row.people_booked, tone: 'text-ink' },
                      { label: 'Seats left', value: row.remaining_capacity, tone: 'text-ink' },
                      { label: 'Pending', value: row.pending_reservations, tone: 'text-amber-800' },
                      { label: 'Cancelled', value: row.cancelled_reservations, tone: 'text-rose-700' },
                    ].map((cell) => (
                      <div key={cell.label} className="rounded-lg bg-paper-dark/70 px-2 py-2">
                        <dt className="text-[10px] uppercase tracking-wide text-ink/45">{cell.label}</dt>
                        <dd className={`text-sm font-semibold tabular-nums ${cell.tone}`}>{cell.value}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
}