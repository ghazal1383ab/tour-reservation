import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  Compass,
  Ticket,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { Alert, Card, ErrorState, PageHeader, Skeleton, buttonClass } from '../components/ui';
import TourCard from '../components/TourCard';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/useAsync';
import { money, pluralize } from '../lib/format';
import type { SummaryReport, Tour } from '../types';

function StatCard({
  label,
  value,
  icon,
  hint,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  hint?: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">{label}</p>
        <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700">{icon}</span>
      </div>
      <p className="mt-3 font-display text-3xl leading-none text-ink">{value}</p>
      {hint && <p className="mt-2 text-xs text-ink/50">{hint}</p>}
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const summary = useAsync<SummaryReport>(() => api.summary(), []);
  const tours = useAsync<Tour[]>(() => api.tours({ sort_by: 'start_date', order: 'asc' }), []);

  const featured = (tours.data ?? []).slice(0, 3);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title={user ? `Welcome back, ${user.first_name}` : 'Plan your next departure'}
        description="Live availability, your reservations and the sales picture — all read straight from the reservation API."
        actions={
          <>
            <Link to="/tours" className={buttonClass('primary', 'md')}>
              <Compass className="size-4" aria-hidden="true" />
              Browse tours
            </Link>
            <Link to="/reservations" className={buttonClass('secondary', 'md')}>
              <Ticket className="size-4" aria-hidden="true" />
              My reservations
            </Link>
          </>
        }
      />

      {summary.error && <ErrorState message={summary.error} onRetry={summary.reload} />}

      <section aria-label="Summary metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.loading ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32" />)
        ) : summary.data ? (
          <>
            <StatCard
              label="Tours"
              value={String(summary.data.tours_count)}
              icon={<Compass className="size-4" aria-hidden="true" />}
              hint="Departures in the catalogue"
            />
            <StatCard
              label="Travelers"
              value={String(summary.data.travelers_count)}
              icon={<Users className="size-4" aria-hidden="true" />}
              hint="Registered traveler accounts"
            />
            <StatCard
              label="Confirmed"
              value={String(summary.data.confirmed_reservations)}
              icon={<CalendarCheck className="size-4" aria-hidden="true" />}
              hint="Confirmed reservations"
            />
            <StatCard
              label="Revenue"
              value={money(summary.data.total_revenue)}
              icon={<Wallet className="size-4" aria-hidden="true" />}
              hint="Completed payments only"
            />
          </>
        ) : null}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            to: '/tours',
            title: 'Find a tour',
            body: 'Filter by destination, budget and departure date, then book in two steps.',
            icon: <Compass className="size-5" aria-hidden="true" />,
          },
          {
            to: '/reservations',
            title: 'Your bookings',
            body: 'Review every reservation, its payment status and cancel a confirmed seat.',
            icon: <Ticket className="size-5" aria-hidden="true" />,
          },
          {
            to: '/reports',
            title: 'Sales reports',
            body: 'Revenue, best-selling departures and reservations per tour.',
            icon: <BarChart3 className="size-5" aria-hidden="true" />,
          },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="group rounded-2xl border border-ink/10 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-brand-900 text-sand-300">{item.icon}</span>
            <h2 className="mt-4 flex items-center gap-1.5 font-display text-lg text-ink">
              {item.title}
              <ArrowRight className="size-4 text-brand-600 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/60">{item.body}</p>
          </Link>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-ink">Next departures</h2>
            <p className="mt-1 text-sm text-ink/60">The three soonest tours with live seat counts.</p>
          </div>
          <Link to="/tours" className="text-sm font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800">
            View all tours
          </Link>
        </div>

        {tours.loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-80" />
            ))}
          </div>
        ) : tours.error ? (
          <ErrorState message={tours.error} onRetry={tours.reload} />
        ) : featured.length === 0 ? (
          <Alert tone="info" title="No departures published yet">
            The catalogue is empty. Check back once the operations team publishes new tours.
          </Alert>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((tour) => (
              <TourCard key={tour.tour_id} tour={tour} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 rounded-2xl bg-brand-900 p-6 text-white sm:grid-cols-[1.4fr_1fr] sm:p-8">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sand-300">
            <TrendingUp className="size-4" aria-hidden="true" /> Demo payment flow
          </p>
          <h2 className="mt-2 font-display text-2xl leading-snug">
            Reservations are recorded instantly — no card is charged.
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-brand-100/80">
            This deployment talks to a reservation API that simulates payment completion and cancellation. Seat
            counts and revenue figures are the values returned by that API
            {summary.data ? ` (${summary.data.confirmed_reservations} confirmed ${pluralize(summary.data.confirmed_reservations, 'reservation')} so far)` : ''}.
          </p>
        </div>
        <div className="flex flex-col justify-center gap-2 sm:items-end">
          <Link to="/reports/revenue" className={buttonClass('secondary', 'md', 'bg-white/10 text-white border-white/25 hover:bg-white/15 hover:border-white/40')}>
            Revenue report
          </Link>
          <Link to="/reports/best-selling" className={buttonClass('ghost', 'md', 'text-sand-300 hover:bg-white/10')}>
            Best-selling tour
          </Link>
        </div>
      </section>
    </div>
  );
}