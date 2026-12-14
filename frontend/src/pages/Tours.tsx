import { useEffect, useMemo, useState } from 'react';
import { ArrowDownWideNarrow, ArrowUpWideNarrow, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { Alert, Button, Card, EmptyState, ErrorState, Field, Input, PageHeader, Select, Skeleton } from '../components/ui';
import TourCard from '../components/TourCard';
import { api } from '../lib/api';
import { useAsync } from '../lib/useAsync';
import type { SortOrder, Tour, TourSort } from '../types';

const SORT_OPTIONS: Array<{ value: TourSort; label: string }> = [
  { value: 'start_date', label: 'Departure date' },
  { value: 'price', label: 'Price' },
  { value: 'name', label: 'Tour name' },
  { value: 'remaining_capacity', label: 'Remaining seats' },
];

export default function Tours() {
  const [destination, setDestination] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<TourSort>('start_date');
  const [order, setOrder] = useState<SortOrder>('asc');

  // Debounced values actually sent to the API.
  const [query, setQuery] = useState<{ destination: string; max_price?: number }>({
    destination: '',
    max_price: undefined,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const parsed = Number(maxPrice);
      const validMax = maxPrice.trim() !== '' && Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
      setQuery({ destination: destination.trim(), max_price: validMax });
    }, 350);
    return () => clearTimeout(timer);
  }, [destination, maxPrice]);

  const { data, loading, error, reload } = useAsync<Tour[]>(
    () =>
      api.tours({
        destination: query.destination || undefined,
        max_price: query.max_price,
        sort_by: sortBy,
        order,
      }),
    [query.destination, query.max_price, sortBy, order],
  );

  const tours = data ?? [];
  const hasFilters = Boolean(destination || maxPrice);

  const summary = useMemo(() => {
    if (tours.length === 0) return null;
    const cheapest = Math.min(...tours.map((tour) => Number(tour.price)));
    return { cheapest, count: tours.length };
  }, [tours]);

  const resetFilters = () => {
    setDestination('');
    setMaxPrice('');
    setQuery({ destination: '', max_price: undefined });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Tours & departures"
        description="Every departure below comes from the live API, including the current number of seats still available."
      />

      <Card className="p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">
          <SlidersHorizontal className="size-4 text-brand-600" aria-hidden="true" />
          Filter & sort
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr_auto] lg:items-end">
          <Field label="Destination" htmlFor="destination" hint="Matches the destination field, e.g. Italy.">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/35"
                aria-hidden="true"
              />
              <Input
                id="destination"
                type="search"
                className="pl-9"
                placeholder="Search destinations"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
              />
            </div>
          </Field>

          <Field label="Maximum price (Toman)" htmlFor="max_price" hint="Leave empty for any budget.">
            <Input
              id="max_price"
              type="number"
              min={0}
              step={50}
              inputMode="decimal"
              placeholder="e.g. 2500"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
            />
          </Field>

          <Field label="Sort by" htmlFor="sort_by">
            <Select
              id="sort_by"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as TourSort)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setOrder((value) => (value === 'asc' ? 'desc' : 'asc'))}
              aria-label={`Sort ${order === 'asc' ? 'descending' : 'ascending'}`}
              className="flex-1 lg:flex-none"
            >
              {order === 'asc' ? (
                <ArrowUpWideNarrow className="size-4" aria-hidden="true" />
              ) : (
                <ArrowDownWideNarrow className="size-4" aria-hidden="true" />
              )}
              {order === 'asc' ? 'Asc' : 'Desc'}
            </Button>
            <Button variant="ghost" onClick={resetFilters} disabled={!hasFilters} aria-label="Clear filters">
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset
            </Button>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink/60">
        <p aria-live="polite">
          {loading ? (
            'Searching departures…'
          ) : error ? (
            'Results unavailable'
          ) : (
            <>
              <span className="font-semibold text-ink">{tours.length}</span>{' '}
              {tours.length === 1 ? 'tour' : 'tours'} found
              {summary ? ` · from ${summary.cheapest.toLocaleString('en-US')} Toman` : ''}
            </>
          )}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="rounded text-xs font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Clear all filters
          </button>
        )}
      </div>

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-80" />
          ))}
        </div>
      ) : tours.length === 0 && !error ? (
        <EmptyState
          icon={<Search className="size-8" aria-hidden="true" />}
          title={hasFilters ? 'No tours match those filters' : 'No departures published'}
          description={
            hasFilters
              ? 'Try widening the budget, clearing the destination, or sorting by a different field.'
              : 'The catalogue is currently empty. New departures appear here as soon as they are published.'
          }
          action={
            hasFilters ? (
              <Button variant="secondary" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : (
              <Button variant="secondary" onClick={reload}>
                Refresh catalogue
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((tour) => (
            <TourCard key={tour.tour_id} tour={tour} />
          ))}
        </div>
      )}

      {!loading && !error && tours.length > 0 && (
        <Alert tone="info" title="Seats update in real time">
          Remaining capacity is the number of seats the API currently reports for each departure. Booking more
          seats than remain is rejected by the API and shown on the booking form.
        </Alert>
      )}
    </div>
  );
}