import type {
  AuthResponse,
  BestSellingTour,
  CreateReservationPayload,
  RegisterPayload,
  ReservationsPerTourRow,
  Reservation,
  RevenueReport,
  SaleRow,
  SummaryReport,
  Tour,
  TourQuery,
  User,
} from '../types';

/**
 * Base URL of the Tour Reservation API.
 *
 * - Set VITE_API_BASE_URL in .env to point at a locally running FastAPI
 *   backend (e.g. http://127.0.0.1:8000/api).
 * - When the variable is missing, local development falls back to
 *   http://127.0.0.1:8000/api and production builds use the same-origin
 *   `/api` prefix (Vercel serverless functions that implement this contract).
 */
const envBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();

/** Primary base: the configured API, or the same-origin `/api` prefix. */
export const API_BASE_URL: string = envBase && envBase.length > 0 ? envBase.replace(/\/+$/, '') : '/api';

/**
 * Secondary base used only when the primary is unreachable (e.g. a Vite dev
 * server without the FastAPI backend running, or a static preview). It keeps
 * local development working with the documented default while production
 * builds talk to the same-origin API.
 */
const FALLBACK_BASE_URL: string | null =
  envBase && envBase.length > 0 && envBase.replace(/\/+$/, '') !== '/api'
    ? envBase.replace(/\/+$/, '')
    : import.meta.env.DEV
      ? 'http://127.0.0.1:8000/api'
      : null;

const TOKEN_KEY = 'travello.token';

let unauthorizedHandler: (() => void) | null = null;

/** Registered by the auth provider so a 401 can clear the session globally. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export function getToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable (private mode) — session stays in memory only */
  }
}

export class ApiError extends Error {
  status: number;
  fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
}

function normalizeDetail(detail: unknown): { message: string; fields: Record<string, string> } {
  const fields: Record<string, string> = {};

  if (typeof detail === 'string') return { message: detail, fields };

  if (Array.isArray(detail)) {
    const messages: string[] = [];
    for (const item of detail) {
      if (!item || typeof item !== 'object') continue;
      const loc: unknown[] = Array.isArray((item as { loc?: unknown }).loc)
        ? ((item as { loc: unknown[] }).loc)
        : [];
      const rawField = loc.length ? String(loc[loc.length - 1]) : '';
      const field = rawField === 'body' || rawField === 'query' ? '' : rawField;
      const msg = String((item as { msg?: unknown }).msg ?? 'Invalid value');
      if (field) fields[field] = fields[field] ? `${fields[field]}; ${msg}` : msg;
      messages.push(field ? `${field}: ${msg}` : msg);
    }
    return { message: messages.join(' · ') || 'The request could not be processed.', fields };
  }

  if (detail && typeof detail === 'object') {
    const obj = detail as Record<string, unknown>;
    if (typeof obj.message === 'string') return { message: obj.message, fields };
    return { message: 'The request could not be processed.', fields };
  }

  return { message: 'The request could not be processed.', fields };
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = false, signal } = options;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const init: RequestInit = { method, headers, signal };
  if (body !== undefined) init.body = JSON.stringify(body);

  const primaryUrl = `${API_BASE_URL}${path}`;
  const fallbackUrl = FALLBACK_BASE_URL && FALLBACK_BASE_URL !== API_BASE_URL ? `${FALLBACK_BASE_URL}${path}` : null;

  const isHtml = (res: Response) => (res.headers.get('content-type') ?? '').includes('text/html');

  let response: Response;
  try {
    response = await fetch(primaryUrl, init);

    // A dev server/static host answering with an HTML 404 means the API is not
    // mounted on this origin — retry against the configured backend if we have one.
    if (fallbackUrl && response.status === 404 && isHtml(response)) {
      response = await fetch(fallbackUrl, init);
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    if (!fallbackUrl) {
      throw new ApiError(0, 'Cannot reach the reservation API. Please try again.');
    }
    try {
      response = await fetch(fallbackUrl, init);
    } catch {
      throw new ApiError(0, 'Cannot reach the reservation API. Is the backend running?');
    }
  }

  if (response.status === 204) return undefined as T;

  let payload: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      setToken(null);
      unauthorizedHandler?.();
    }
    const detail =
      payload && typeof payload === 'object' && 'detail' in (payload as Record<string, unknown>)
        ? (payload as { detail: unknown }).detail
        : payload;
    const { message, fields } = normalizeDetail(detail);
    throw new ApiError(response.status, message, fields);
  }

  return payload as T;
}

function toQuery(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

function normalizeRevenue(raw: unknown): RevenueReport {
  if (typeof raw === 'number') return { total_revenue: raw, completed_payments: 0 };
  const obj = (raw ?? {}) as Record<string, unknown>;
  const total =
    (obj.total_revenue as number | undefined) ??
    (obj.total as number | undefined) ??
    (obj.revenue as number | undefined) ??
    0;
  return {
    total_revenue: Number(total) || 0,
    completed_payments: Number(obj.completed_payments ?? 0) || 0,
  };
}

export const api = {
  /* ---------------------------------------------------------------- auth */
  async login(email: string, password: string): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } });
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/register', { method: 'POST', body: payload });
  },

  async me(): Promise<User> {
    return request<User>('/auth/me', { auth: true });
  },

  /* --------------------------------------------------------------- tours */
  async tours(query: TourQuery = {}): Promise<Tour[]> {
    return request<Tour[]>(`/tours${toQuery({
      destination: query.destination,
      max_price: query.max_price,
      sort_by: query.sort_by,
      order: query.order,
    })}`);
  },

  async tour(tourId: number): Promise<Tour> {
    return request<Tour>(`/tours/${tourId}`);
  },

  /* -------------------------------------------------------- reservations */
  async createReservation(payload: CreateReservationPayload): Promise<Reservation> {
    return request<Reservation>('/reservations', { method: 'POST', body: payload, auth: true });
  },

  async reservations(): Promise<Reservation[]> {
    return request<Reservation[]>('/reservations', { auth: true });
  },

  async reservation(reservationId: number): Promise<Reservation> {
    return request<Reservation>(`/reservations/${reservationId}`, { auth: true });
  },

  async cancelReservation(reservationId: number): Promise<{ message: string }> {
    return request<{ message: string }>(`/reservations/${reservationId}/cancel`, {
      method: 'POST',
      auth: true,
    });
  },

  /* ------------------------------------------------------------- reports */
  async summary(): Promise<SummaryReport> {
    return request<SummaryReport>('/reports/summary');
  },

  async revenue(): Promise<RevenueReport> {
    return normalizeRevenue(await request<unknown>('/reports/revenue'));
  },

  async sales(): Promise<SaleRow[]> {
    return request<SaleRow[]>('/reports/sales');
  },

  async bestSelling(): Promise<BestSellingTour | null> {
    const raw = await request<BestSellingTour | null>('/reports/best-selling');
    return raw ?? null;
  },

  async reservationsPerTour(): Promise<ReservationsPerTourRow[]> {
    return request<ReservationsPerTourRow[]>('/reports/reservations-per-tour');
  },
};
