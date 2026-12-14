import { Link } from 'react-router-dom';
import { ArrowRight, BadgeDollarSign, CheckCircle2, Info, Wallet } from 'lucide-react';
import { Alert, Card, ErrorState, PageHeader, Skeleton, buttonClass } from '../../components/ui';
import ReportTabs from '../../components/ReportTabs';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { money } from '../../lib/format';

export default function Revenue() {
  const { data, loading, error, reload } = useAsync(() => api.revenue(), []);
  const revenue = data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reports"
        title="Revenue"
        description="Total revenue from completed payments on confirmed reservations, as reported by the API."
      />

      <ReportTabs />

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading ? (
        <Skeleton className="h-72" />
      ) : revenue ? (
        <>
          <Card className="overflow-hidden">
            <div className="bg-brand-900 px-6 py-8 text-white sm:px-8">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sand-300">
                <Wallet className="size-4" aria-hidden="true" />
                Completed-payment revenue
              </p>
              <p className="mt-3 font-display text-5xl leading-none sm:text-6xl">
                {money(revenue.total_revenue)}
              </p>
              <p className="mt-3 flex items-center gap-1.5 text-sm text-brand-100/80">
                <CheckCircle2 className="size-4 text-brand-300" aria-hidden="true" />
                {revenue.completed_payments} completed{' '}
                {revenue.completed_payments === 1 ? 'payment' : 'payments'} counted
              </p>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
              <div className="rounded-xl bg-paper-dark/70 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink/45">
                  <BadgeDollarSign className="size-3.5" aria-hidden="true" /> What is included
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                  Only reservations that are both <span className="font-semibold text-ink">Confirmed</span> and
                  have a <span className="font-semibold text-ink">Completed</span> payment status contribute to
                  this total.
                </p>
              </div>
              <div className="rounded-xl bg-paper-dark/70 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink/45">
                  <Info className="size-3.5" aria-hidden="true" /> Demo environment
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                  Payments are simulated by the reservation API. The figure is real data from the database, but no
                  money actually moves.
                </p>
              </div>
            </div>
          </Card>

          <div className="flex flex-wrap gap-2">
            <Link to="/reports" className={buttonClass('primary', 'md')}>
              Sales by tour
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/reports/best-selling" className={buttonClass('secondary', 'md')}>
              Best-selling tour
            </Link>
            <Link to="/tours" className={buttonClass('ghost', 'md')}>
              Browse tours
            </Link>
          </div>

          <Alert tone="info" title="Revenue is read-only">
            This report is derived from reservation records. Create or cancel reservations from the booking flow
            and the total updates on the next load.
          </Alert>
        </>
      ) : (
        <Alert tone="info" title="No revenue recorded yet">
          The total appears once a reservation is confirmed with a completed payment.
        </Alert>
      )}
    </div>
  );
}