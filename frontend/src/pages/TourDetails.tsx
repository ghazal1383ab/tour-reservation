import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, MapPin, Ticket, Users } from 'lucide-react';
import { Alert, Button, Card, ErrorState, Skeleton, StatusPill, buttonClass } from '../components/ui';
import { api } from '../lib/api';
import { useAsync } from '../lib/useAsync';
import { dateRange, money, pluralize } from '../lib/format';
import type { Tour } from '../types';

export default function TourDetails() {
  const { tourId } = useParams<{ tourId: string }>();
  const id = Number(tourId);
  const { data: tour, loading, error, reload } = useAsync<Tour | null>(
    async () => {
      if (!Number.isFinite(id) || id <= 0) return null;
      try {
        return await api.tour(id);
      } catch (err) {
        if (err instanceof Error && err.message.includes('not found')) return null;
        throw err;
      }
    },
    [id],
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-72 w-full" />
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Skeleton className="h-64" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link to="/tours" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to tours
        </Link>
        <ErrorState message={error} onRetry={reload} />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="space-y-4">
        <Link to="/tours" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to tours
        </Link>
        <Alert tone="warning" title={`Tour ${tourId ?? ''} was not found`}>
          It may have been removed from the catalogue. Browse the current departures to find an alternative.
        </Alert>
        <Link to="/tours" className={buttonClass('primary', 'md')}>
          Browse tours
        </Link>
      </div>
    );
  }

  const soldOut = tour.remaining_capacity <= 0;
  const lowSeats = !soldOut && tour.remaining_capacity <= 5;

  return (
    <div className="space-y-6">
      <Link to="/tours" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to tours
      </Link>

      <div className="overflow-hidden rounded-2xl bg-brand-100">
        {tour.image_url ? (
          <img
            src={tour.image_url}
            alt={`${tour.destination} — ${tour.tour_name}`}
            className="h-56 w-full object-cover sm:h-80"
          />
        ) : (
          <div className="grid h-56 w-full place-items-center text-brand-600 sm:h-80">
            <MapPin className="size-10" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">{tour.destination}</p>
            <h1 className="mt-1.5 font-display text-3xl leading-tight text-ink sm:text-4xl">{tour.tour_name}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink/65">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4 text-brand-600" aria-hidden="true" />
                {dateRange(tour.start_date, tour.end_date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4 text-brand-600" aria-hidden="true" />
                {tour.duration_days} {pluralize(tour.duration_days, 'day')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-4 text-brand-600" aria-hidden="true" />
                {tour.remaining_capacity} {pluralize(tour.remaining_capacity, 'seat')} available
              </span>
            </p>
          </div>

          {tour.description && (
            <Card className="p-5 sm:p-6">
              <h2 className="font-display text-xl text-ink">About this departure</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/70">{tour.description}</p>
            </Card>
          )}

          {tour.highlights && tour.highlights.length > 0 && (
            <Card className="p-5 sm:p-6">
              <h2 className="font-display text-xl text-ink">Trip highlights</h2>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {tour.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-ink/70">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-xl text-ink">Good to know</h2>
            <dl className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Departure</dt>
                <dd className="mt-1 text-sm text-ink/75">{dateRange(tour.start_date, tour.end_date)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Destination</dt>
                <dd className="mt-1 text-sm text-ink/75">{tour.destination}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Duration</dt>
                <dd className="mt-1 text-sm text-ink/75">
                  {tour.duration_days} {pluralize(tour.duration_days, 'day')}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Availability</dt>
                <dd className="mt-1">
                  <StatusPill
                    status={soldOut ? 'cancelled' : lowSeats ? 'pending' : 'confirmed'}
                    label={
                      soldOut
                        ? 'Sold out'
                        : `${tour.remaining_capacity} ${pluralize(tour.remaining_capacity, 'seat')} left`
                    }
                  />
                </dd>
              </div>
            </dl>
          </Card>
        </div>

        <Card className="p-5 sm:p-6 lg:sticky lg:top-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">Price per person</p>
          <p className="mt-1 font-display text-4xl leading-none text-ink">{money(tour.price)}</p>
          <p className="mt-2 text-xs text-ink/55">Total is calculated from the number of seats you select.</p>

          <div className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink/60">Departure</span>
              <span className="font-medium text-ink">{dateRange(tour.start_date, tour.end_date)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink/60">Seats available</span>
              <span className="font-medium text-ink">{tour.remaining_capacity}</span>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {soldOut ? (
              <Button fullWidth disabled>
                Sold out
              </Button>
            ) : (
              <Link to={`/book/${tour.tour_id}`} className={buttonClass('primary', 'lg', 'w-full')}>
                <Ticket className="size-4" aria-hidden="true" />
                Book this tour
              </Link>
            )}
            <Link to="/tours" className={buttonClass('secondary', 'md', 'w-full')}>
              Keep browsing
            </Link>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-ink/45">
            Demo payment flow: the API records the reservation with a simulated Completed payment. No real card
            is charged.
          </p>
        </Card>
      </div>
    </div>
  );
}