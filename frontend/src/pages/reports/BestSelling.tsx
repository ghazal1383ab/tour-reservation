import { Link } from 'react-router-dom';
import { ArrowRight, Crown, MapPin, Sparkles, Ticket, Users } from 'lucide-react';
import { Alert, Card, ErrorState, PageHeader, Skeleton, buttonClass } from '../../components/ui';
import ReportTabs from '../../components/ReportTabs';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { money, pluralize } from '../../lib/format';
import type { BestSellingTour } from '../../types';

export default function BestSelling() {
  const { data, loading, error, reload } = useAsync<BestSellingTour | null>(() => api.bestSelling(), []);
  const tour = data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reports"
        title="Best-selling tour"
        description="The single departure with the most people booked across confirmed, completed reservations."
      />

      <ReportTabs />

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading ? (
        <Skeleton className="h-96" />
      ) : !tour ? (
        <Alert tone="info" title="No sales to rank yet">
          The best-selling tour appears as soon as the first confirmed reservation with a completed payment is
          recorded.
        </Alert>
      ) : (
        <Card className="overflow-hidden">
          <div className="grid lg:grid-cols-[1.1fr_1fr]">
            <div className="relative bg-brand-100">
              {tour.image_url ? (
                <img
                  src={tour.image_url}
                  alt={`${tour.destination} — ${tour.tour_name}`}
                  className="h-56 w-full object-cover lg:h-full"
                />
              ) : (
                <div className="grid h-56 w-full place-items-center text-brand-600 lg:h-full">
                  <MapPin className="size-10" aria-hidden="true" />
                </div>
              )}
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-sand-300 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-brand-950 shadow">
                <Crown className="size-3.5" aria-hidden="true" />
                #1 by people booked
              </span>
            </div>

            <div className="p-5 sm:p-7">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Top performer
              </p>
              <h2 className="mt-2 font-display text-3xl leading-tight text-ink">{tour.tour_name}</h2>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink/60">
                <MapPin className="size-4 text-brand-600" aria-hidden="true" />
                {tour.destination}
              </p>

              <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-ink/10 pt-4">
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink/45">
                    <Users className="size-3.5" aria-hidden="true" /> People booked
                  </dt>
                  <dd className="mt-1 font-display text-3xl leading-none text-ink">{tour.people_booked}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink/45">
                    <Ticket className="size-3.5" aria-hidden="true" /> Reservations
                  </dt>
                  <dd className="mt-1 font-display text-3xl leading-none text-ink">{tour.reservation_count}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Total sales</dt>
                  <dd className="mt-1 font-display text-2xl leading-none text-ink">{money(tour.total_sales)}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link to={`/tours/${tour.tour_id}`} className={buttonClass('primary', 'md', 'flex-1')}>
                  View tour details
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link to={`/book/${tour.tour_id}`} className={buttonClass('secondary', 'md', 'flex-1')}>
                  Book this tour
                </Link>
              </div>
            </div>
          </div>
        </Card>
      )}

      {!loading && !error && tour && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <h3 className="font-display text-lg text-ink">How this is ranked</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/60">
              The API ranks departures by the number of people booked — {tour.people_booked}{' '}
              {pluralize(tour.people_booked, 'person', 'people')} across {tour.reservation_count}{' '}
              {pluralize(tour.reservation_count, 'reservation')} on this tour.
            </p>
          </Card>
          <Card className="p-5">
            <h3 className="font-display text-lg text-ink">Ranking by revenue instead?</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/60">
              The sales report ranks the same confirmed, completed reservations by total sales amount.
            </p>
            <Link to="/reports" className="mt-3 inline-block text-sm font-semibold text-brand-700 underline underline-offset-2">
              Open sales report
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}