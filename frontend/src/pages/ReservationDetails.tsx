import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  MapPin,
  Receipt,
  Ticket,
  Users,
} from 'lucide-react';
import {
  Alert,
  Button,
  Card,
  ConfirmDialog,
  ErrorState,
  Skeleton,
  StatusPill,
  buttonClass,
} from '../components/ui';
import { ApiError, api } from '../lib/api';
import { useAsync } from '../lib/useAsync';
import { formatDate, formatDateTime, money, pluralize } from '../lib/format';
import type { Reservation } from '../types';

export default function ReservationDetails() {
  const { reservationId } = useParams<{ reservationId: string }>();
  const navigate = useNavigate();
  const id = Number(reservationId);

  const { data, loading, error, reload } = useAsync<Reservation | null>(
    async () => {
      if (!Number.isFinite(id) || id <= 0) return null;
      try {
        return await api.reservation(id);
      } catch (err) {
        if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null;
        throw err;
      }
    },
    [id],
  );

  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const reservation = data;

  async function cancel() {
    if (!reservation) return;
    setCancelling(true);
    setCancelError(null);
    try {
      await api.cancelReservation(reservation.reservation_id);
      setNotice('The reservation was cancelled and the seats were released.');
      setConfirming(false);
      reload();
    } catch (err) {
      setCancelError(err instanceof ApiError ? err.message : 'Cancellation failed. Please try again.');
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link to="/reservations" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
          <ArrowLeft className="size-4" aria-hidden="true" /> My reservations
        </Link>
        <ErrorState message={error} onRetry={reload} />
      </div>
    );
  }

  if (!reservation) {
    return (
      <div className="space-y-4">
        <Link to="/reservations" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
          <ArrowLeft className="size-4" aria-hidden="true" /> My reservations
        </Link>
        <Alert tone="warning" title="Reservation not available">
          Reservation {reservationId ?? ''} does not exist or does not belong to the signed-in account.
        </Alert>
        <Link to="/reservations" className={buttonClass('primary', 'md')}>
          Back to my reservations
        </Link>
      </div>
    );
  }

  const canCancel = reservation.status.toLowerCase() === 'confirmed';

  return (
    <div className="space-y-6">
      <Link to="/reservations" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800">
        <ArrowLeft className="size-4" aria-hidden="true" /> My reservations
      </Link>

      {notice && (
        <Alert tone="success" title="Reservation updated">
          {notice}
        </Alert>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
            Reservation #{reservation.reservation_id}
          </p>
          <h1 className="mt-1.5 font-display text-3xl leading-tight text-ink">{reservation.tour_name}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ink/60">
            <MapPin className="size-4 text-brand-600" aria-hidden="true" />
            {reservation.destination}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={reservation.status} />
          <StatusPill status={reservation.payment_status ?? 'Not recorded'} label={`Payment: ${reservation.payment_status ?? 'Not recorded'}`} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <Card className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-xl text-ink">
            <Receipt className="size-5 text-brand-600" aria-hidden="true" />
            Reservation details
          </h2>
          <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Tour</dt>
              <dd className="mt-1 text-sm text-ink">
                <Link to={`/tours/${reservation.tour_id}`} className="font-medium text-brand-700 underline underline-offset-2">
                  {reservation.tour_name}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Destination</dt>
              <dd className="mt-1 text-sm text-ink">{reservation.destination}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Seats</dt>
              <dd className="mt-1 flex items-center gap-1.5 text-sm text-ink">
                <Users className="size-4 text-brand-600" aria-hidden="true" />
                {reservation.number_of_people}{' '}
                {pluralize(reservation.number_of_people, 'person', 'people')}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Total price</dt>
              <dd className="mt-1 text-sm font-semibold text-ink">{money(reservation.total_price)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Booked on</dt>
              <dd className="mt-1 flex items-center gap-1.5 text-sm text-ink">
                <CalendarDays className="size-4 text-brand-600" aria-hidden="true" />
                {formatDateTime(reservation.reservation_date)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Payment method</dt>
              <dd className="mt-1 flex items-center gap-1.5 text-sm text-ink">
                <CreditCard className="size-4 text-brand-600" aria-hidden="true" />
                {(reservation.payment_method ?? 'Not recorded').replace(/_/g, ' ')}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Status</dt>
              <dd className="mt-1 text-sm text-ink">{reservation.status}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Payment status</dt>
              <dd className="mt-1 text-sm text-ink">{reservation.payment_status ?? 'Not recorded'}</dd>
            </div>
          </dl>
        </Card>

        <Card className="p-5 sm:p-6 lg:sticky lg:top-6">
          <h2 className="font-display text-xl text-ink">Manage booking</h2>
          <div className="mt-4 rounded-xl bg-paper-dark px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-ink/45">Reservation date</p>
            <p className="mt-1 text-sm font-medium text-ink">{formatDate(reservation.reservation_date)}</p>
          </div>

          <div className="mt-4 space-y-2">
            <Link to={`/tours/${reservation.tour_id}`} className={buttonClass('secondary', 'md', 'w-full')}>
              <Ticket className="size-4" aria-hidden="true" />
              View tour
            </Link>
            {canCancel ? (
              <Button
                variant="ghost"
                fullWidth
                className="text-rose-700 hover:bg-rose-50"
                onClick={() => {
                  setCancelError(null);
                  setConfirming(true);
                }}
              >
                Cancel reservation
              </Button>
            ) : (
              <p className="rounded-xl bg-ink/5 px-3 py-2.5 text-center text-xs text-ink/55">
                {reservation.status === 'Cancelled' || reservation.status === 'Canceled'
                  ? 'This reservation is already cancelled.'
                  : 'Only confirmed reservations can be cancelled.'}
              </p>
            )}
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-ink/45">
            Demo payment flow: payments and cancellations are simulated by the API. No real charge or refund is
            processed.
          </p>
        </Card>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Cancel this reservation?"
        description={
          <>
            Reservation <span className="font-semibold text-ink">#{reservation.reservation_id}</span> for{' '}
            <span className="font-semibold text-ink">{reservation.tour_name}</span> will be marked as cancelled
            and {reservation.number_of_people}{' '}
            {pluralize(reservation.number_of_people, 'seat')} released. This cannot be undone.
            {cancelError && (
              <span className="mt-2 block font-medium text-rose-700" role="alert">
                {cancelError}
              </span>
            )}
          </>
        }
        confirmLabel="Yes, cancel reservation"
        loading={cancelling}
        onConfirm={cancel}
        onCancel={() => {
          if (cancelling) return;
          setConfirming(false);
          if (notice) navigate('/reservations');
        }}
      />
    </div>
  );
}