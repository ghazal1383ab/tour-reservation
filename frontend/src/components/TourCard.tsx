import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, MapPin, Ticket } from 'lucide-react';
import type { Tour } from '../types';
import { dateRange, money, pluralize } from '../lib/format';
import { Button, Card, buttonClass, cn } from './ui';

export default function TourCard({ tour, className }: { tour: Tour; className?: string }) {
  const soldOut = tour.remaining_capacity <= 0;
  const lowSeats = !soldOut && tour.remaining_capacity <= 5;

  return (
    <Card
      as="article"
      className={cn('group flex flex-col overflow-hidden transition-shadow hover:shadow-lg', className)}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-100">
        {tour.image_url ? (
          <img
            src={tour.image_url}
            alt={`${tour.destination} — ${tour.tour_name}`}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid size-full place-items-center bg-brand-100 text-brand-600">
            <MapPin className="size-8" aria-hidden="true" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-brand-800 shadow-sm">
          {tour.destination}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div>
          <h3 className="font-display text-lg leading-snug text-ink">
            <Link
              to={`/tours/${tour.tour_id}`}
              className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              {tour.tour_name}
            </Link>
          </h3>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink/60">
            <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
            {dateRange(tour.start_date, tour.end_date)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg bg-paper-dark px-2 py-1 font-medium text-ink/70">
            {tour.duration_days} {pluralize(tour.duration_days, 'day')}
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold',
              soldOut
                ? 'bg-rose-50 text-rose-700'
                : lowSeats
                  ? 'bg-amber-50 text-amber-800'
                  : 'bg-emerald-50 text-emerald-800',
            )}
          >
            <Ticket className="size-3.5" aria-hidden="true" />
            {soldOut
              ? 'Sold out'
              : `${tour.remaining_capacity} ${pluralize(tour.remaining_capacity, 'seat')} left`}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-ink/45">From</p>
            <p className="font-display text-xl text-ink">{money(tour.price)}</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link to={`/tours/${tour.tour_id}`} className={buttonClass('secondary', 'sm')}>
              View details
            </Link>
            {soldOut ? (
              <Button size="sm" disabled className="whitespace-nowrap">
                Sold out
              </Button>
            ) : (
              <Link to={`/book/${tour.tour_id}`} className={buttonClass('primary', 'sm', 'whitespace-nowrap')}>
                Book this tour
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
