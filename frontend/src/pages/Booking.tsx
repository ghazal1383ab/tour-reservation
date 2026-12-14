import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import { Alert, Button, Card, ErrorState, Field, Select, Skeleton, buttonClass } from '../components/ui';
import { ApiError, api } from '../lib/api';
import { useAsync } from '../lib/useAsync';
import { dateRange, money, pluralize } from '../lib/format';
import type { Reservation, Tour } from '../types';

const PAYMENT_METHODS = [
  { value: 'credit_card', label: 'Credit / debit card (simulated)' },
  { value: 'bank_transfer', label: 'Bank transfer (simulated)' },
  { value: 'paypal', label: 'PayPal (simulated)' },
  { value: 'cash', label: 'Pay at the meeting point (simulated)' },
];

export default function Booking() {
  const { tourId } = useParams<{ tourId: string }>();
  const navigate = useNavigate();
  const id = Number(tourId);

  const { data: tour, loading, error, reload } = useAsync<Tour | null>(
    async () => {
      if (!Number.isFinite(id) || id <= 0) return null;
      try {
        return await api.tour(id);
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) return null;
        throw err;
      }
    },
    [id],
  );

  const [people, setPeople] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].value);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [reservation, setReservation] = useState<Reservation | null>(null);

  const total = useMemo(() => {
    const price = Number(tour?.price ?? 0);
    return price * people;
  }, [tour?.price, people]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-32" />
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Skeleton className="h-96" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link to="/tours" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to tours
        </Link>
        <ErrorState message={error} onRetry={reload} />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="space-y-4">
        <Link to="/tours" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to tours
        </Link>
        <Alert tone="warning" title="That tour is no longer available">
          We could not load tour {tourId ?? ''}. Pick another departure from the catalogue.
        </Alert>
        <Link to="/tours" className={buttonClass('primary', 'md')}>
          Browse tours
        </Link>
      </div>
    );
  }

  if (reservation) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-600 text-white">
            <CheckCircle2 className="size-7" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-3xl text-emerald-950">Reservation confirmed</h1>
          <p className="mt-2 text-sm text-emerald-900/80">
            Your seats are held. Keep the reservation ID below for your records.
          </p>
          <p className="mt-4 inline-block rounded-xl bg-white px-4 py-2 font-mono text-lg font-semibold text-emerald-900 ring-1 ring-inset ring-emerald-600/20">
            #{reservation.reservation_id}
          </p>
        </div>

        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-xl text-ink">{reservation.tour_name}</h2>
          <p className="mt-1 text-sm text-ink/60">{reservation.destination}</p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-ink/45">Seats</dt>
              <dd className="mt-0.5 text-sm font-medium text-ink">
                {reservation.number_of_people} {pluralize(reservation.number_of_people, 'person', 'people')}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-ink/45">Total</dt>
              <dd className="mt-0.5 text-sm font-medium text-ink">{money(reservation.total_price)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-ink/45">Status</dt>
              <dd className="mt-0.5 text-sm font-medium text-ink">{reservation.status}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-ink/45">Payment</dt>
              <dd className="mt-0.5 text-sm font-medium text-ink">
                {reservation.payment_status} · {(reservation.payment_method ?? 'Not recorded').replace(/_/g, ' ')}
              </dd>
            </div>
          </dl>
        </Card>

        <Alert tone="info" title="Demo payment flow">
          The API simulated a Completed payment for this booking. No card was charged and no real payment was
          taken.
        </Alert>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            to={`/reservations/${reservation.reservation_id}`}
            className={buttonClass('primary', 'md', 'flex-1')}
          >
            View reservation details
          </Link>
          <Link to="/reservations" className={buttonClass('secondary', 'md', 'flex-1')}>
            My reservations
          </Link>
          <Link to="/tours" className={buttonClass('ghost', 'md', 'flex-1')}>
            Book another tour
          </Link>
        </div>
      </div>
    );
  }

  const soldOut = tour.remaining_capacity <= 0;
  const maxPeople = Math.max(tour.remaining_capacity, 1);
  const tooMany = people > tour.remaining_capacity;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const next: Record<string, string> = {};
    if (!Number.isInteger(people) || people < 1) next.people = 'Select at least one seat.';
    else if (people > tour!.remaining_capacity)
      next.people = `Only ${tour!.remaining_capacity} ${pluralize(tour!.remaining_capacity, 'seat')} remain.`;
    if (!paymentMethod) next.payment_method = 'Choose a payment method.';
    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const created = await api.createReservation({
        tour_id: tour!.tour_id,
        number_of_people: people,
        payment_method: paymentMethod,
      });
      setReservation(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fields);
        setFormError(err.message);
        if (err.status === 409 || err.status === 400) reload();
      } else {
        setFormError('Unexpected error while creating the reservation. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Link to={`/tours/${tour.tour_id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to tour details
      </Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Booking</p>
        <h1 className="mt-1.5 font-display text-3xl leading-tight text-ink sm:text-4xl">{tour.tour_name}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink/65">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4 text-brand-600" aria-hidden="true" />
            {dateRange(tour.start_date, tour.end_date)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-4 text-brand-600" aria-hidden="true" />
            {tour.remaining_capacity} {pluralize(tour.remaining_capacity, 'seat')} available
          </span>
        </p>
      </div>

      {soldOut && (
        <Alert tone="error" title="This departure is sold out">
          There are no seats left on this tour. Please choose another departure.
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-xl text-ink">Who is travelling?</h2>
          <p className="mt-1 text-sm text-ink/60">Choose the number of seats and how the demo payment is recorded.</p>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
            {formError && (
              <Alert tone="error" title="Reservation not created">
                {formError}
              </Alert>
            )}

            <Field
              label="Number of people"
              htmlFor="people"
              error={fieldErrors.people}
              hint={`Maximum ${tour.remaining_capacity} for this departure.`}
              required
            >
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setPeople((value) => Math.max(1, value - 1))}
                  disabled={people <= 1 || submitting}
                  aria-label="Remove one seat"
                  className="size-11 shrink-0 px-0"
                >
                  <Minus className="size-4" aria-hidden="true" />
                </Button>
                <input
                  id="people"
                  name="people"
                  type="number"
                  min={1}
                  max={maxPeople}
                  inputMode="numeric"
                  value={people}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    setPeople(Number.isFinite(value) ? value : 1);
                  }}
                  aria-invalid={Boolean(fieldErrors.people) || tooMany}
                  className="h-11 w-full rounded-xl border border-ink/15 bg-white px-3 text-center text-sm font-semibold text-ink focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                />
                <Button
                  variant="secondary"
                  onClick={() => setPeople((value) => Math.min(maxPeople, value + 1))}
                  disabled={people >= tour.remaining_capacity || submitting}
                  aria-label="Add one seat"
                  className="size-11 shrink-0 px-0"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </Field>

            <Field label="Payment method" htmlFor="payment_method" error={fieldErrors.payment_method} required>
              <Select
                id="payment_method"
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value)}
                disabled={submitting}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </Select>
            </Field>

            <div className="rounded-xl bg-paper-dark px-4 py-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink/60">
                  {money(tour.price)} × {people} {pluralize(people, 'seat')}
                </span>
                <span className="font-display text-xl text-ink">{money(total)}</span>
              </div>
            </div>

            <Button type="submit" fullWidth size="lg" loading={submitting} disabled={soldOut}>
              <CreditCard className="size-4" aria-hidden="true" />
              {submitting ? 'Reserving…' : `Confirm reservation · ${money(total)}`}
            </Button>

            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-ink/45">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Demo payment flow — the API records a simulated Completed payment. No real card is charged.
            </p>
          </form>
        </Card>

        <Card className="overflow-hidden lg:sticky lg:top-6">
          {tour.image_url && (
            <img src={tour.image_url} alt={tour.destination} className="h-40 w-full object-cover" />
          )}
          <div className="p-5">
            <h2 className="font-display text-lg text-ink">Booking summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink/60">Tour</dt>
                <dd className="text-right font-medium text-ink">{tour.tour_name}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink/60">Destination</dt>
                <dd className="font-medium text-ink">{tour.destination}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink/60">Duration</dt>
                <dd className="font-medium text-ink">
                  {tour.duration_days} {pluralize(tour.duration_days, 'day')}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-ink/10 pt-2">
                <dt className="text-ink/60">Seats</dt>
                <dd className="font-medium text-ink">{people}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="font-semibold text-ink">Total</dt>
                <dd className="font-display text-lg text-ink">{money(total)}</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-ink/45">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Your token is sent as a Bearer token. Bookings are tied to the signed-in traveler account.
            </p>
            <Link
              to="/reservations"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-800"
            >
              <Ticket className="size-3.5" aria-hidden="true" /> View my reservations
            </Link>
          </div>
        </Card>
      </div>

      <p className="text-xs text-ink/40">
        Need to change plans? Confirmed reservations can be cancelled from{' '}
        <button
          type="button"
          onClick={() => navigate('/reservations')}
          className="font-semibold text-brand-700 underline underline-offset-2"
        >
          My reservations
        </button>
        .
      </p>
    </div>
  );
}