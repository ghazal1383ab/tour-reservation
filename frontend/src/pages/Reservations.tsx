import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, RefreshCw, Ticket, Users } from 'lucide-react';
import {
  Alert,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
  StatusPill,
  buttonClass,
} from '../components/ui';
import { ApiError, api } from '../lib/api';
import { useAsync } from '../lib/useAsync';
import { formatDateTime, money, pluralize } from '../lib/format';
import type { Reservation } from '../types';

export default function Reservations() {
  const { data, loading, error, reload } = useAsync<Reservation[]>(() => api.reservations(), []);
  const [pendingCancel, setPendingCancel] = useState<Reservation | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const reservations = data ?? [];

  async function confirmCancel() {
    if (!pendingCancel) return;
    setCancelling(true);
    setCancelError(null);
    try {
      await api.cancelReservation(pendingCancel.reservation_id);
      setNotice(`Reservation #${pendingCancel.reservation_id} was cancelled. The seats were released.`);
      setPendingCancel(null);
      reload();
    } catch (err) {
      setCancelError(err instanceof ApiError ? err.message : 'Cancellation failed. Please try again.');
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Your account"
        title="My reservations"
        description="Newest first, exactly as returned by the API. Confirmed bookings can be cancelled — the seats go back into the tour's availability."
        actions={
          <>
            <Button variant="secondary" onClick={reload} loading={loading}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Refresh
            </Button>
            <Link to="/tours" className={buttonClass('primary', 'md')}>
              Book a tour
            </Link>
          </>
        }
      />

      {notice && (
        <Alert tone="success" title="Reservation updated">
          {notice}
        </Alert>
      )}

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-36" />
          ))}
        </div>
      ) : reservations.length === 0 && !error ? (
        <EmptyState
          icon={<Ticket className="size-8" aria-hidden="true" />}
          title="No reservations yet"
          description="When you book a departure it will appear here with its status, payment status and total."
          action={
            <Link to="/tours" className={buttonClass('primary', 'md')}>
              Explore tours
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {reservations.map((reservation) => {
            const canCancel = reservation.status.toLowerCase() === 'confirmed';
            return (
              <Card as="li" key={reservation.reservation_id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-brand-900 px-2 py-1 font-mono text-[11px] font-semibold text-sand-300">
                        #{reservation.reservation_id}
                      </span>
                      <StatusPill status={reservation.status} />
                      <StatusPill status={reservation.payment_status ?? 'Not recorded'} label={`Payment: ${reservation.payment_status ?? 'Not recorded'}`} />
                    </div>
                    <h2 className="font-display text-lg leading-snug text-ink">
                      <Link
                        to={`/tours/${reservation.tour_id}`}
                        className="rounded hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      >
                        {reservation.tour_name}
                      </Link>
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink/60">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-3.5" aria-hidden="true" />
                        {reservation.destination}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="size-3.5" aria-hidden="true" />
                        {reservation.number_of_people} {pluralize(reservation.number_of_people, 'person', 'people')}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" aria-hidden="true" />
                        Booked {formatDateTime(reservation.reservation_date)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    <p className="font-display text-xl text-ink">{money(reservation.total_price)}</p>
                    <p className="text-[11px] text-ink/50">
                      {(reservation.payment_method ?? 'Not recorded').replace(/_/g, ' ')}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/reservations/${reservation.reservation_id}`}
                        className={buttonClass('secondary', 'sm')}
                      >
                        View details
                      </Link>
                      {canCancel && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-700 hover:bg-rose-50"
                          onClick={() => {
                            setCancelError(null);
                            setPendingCancel(reservation);
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Cancel this reservation?"
        description={
          pendingCancel ? (
            <>
              Reservation <span className="font-semibold text-ink">#{pendingCancel.reservation_id}</span> for{' '}
              <span className="font-semibold text-ink">{pendingCancel.tour_name}</span> (
              {pendingCancel.number_of_people}{' '}
              {pluralize(pendingCancel.number_of_people, 'seat')}) will be marked as cancelled and the seats
              released. This cannot be undone.
              {cancelError && (
                <span className="mt-2 block font-medium text-rose-700" role="alert">
                  {cancelError}
                </span>
              )}
            </>
          ) : null
        }
        confirmLabel="Yes, cancel reservation"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setPendingCancel(null)}
      />
    </div>
  );
}