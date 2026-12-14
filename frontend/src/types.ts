export interface User {
  traveler_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface RegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  passport_number: string;
  phone_number: string | null;
  password: string;
}

export interface Tour {
  tour_id: number;
  tour_name: string;
  destination: string;
  start_date: string;
  end_date: string;
  price: number;
  remaining_capacity: number;
  duration_days: number;
  image_url: string | null;
  description: string | null;
  highlights: string[] | null;
}

export type TourSort = 'start_date' | 'price' | 'name' | 'remaining_capacity';
export type SortOrder = 'asc' | 'desc';

export interface TourQuery {
  destination?: string;
  max_price?: number;
  sort_by?: TourSort;
  order?: SortOrder;
}

export interface Reservation {
  reservation_id: number;
  tour_id: number;
  tour_name: string;
  destination: string;
  number_of_people: number;
  total_price: number;
  reservation_date: string;
  status: string;
  payment_method: string | null;
  payment_status: string | null;
}

export interface CreateReservationPayload {
  tour_id: number;
  number_of_people: number;
  payment_method: string;
}

export interface SummaryReport {
  tours_count: number;
  travelers_count: number;
  confirmed_reservations: number;
  total_revenue: number;
}

export interface RevenueReport {
  total_revenue: number;
  completed_payments: number;
}

export interface SaleRow {
  tour_id: number;
  tour_name: string;
  destination: string;
  reservation_count: number;
  people_booked: number;
  total_sales: number;
}

export interface BestSellingTour {
  tour_id: number;
  tour_name: string;
  destination: string;
  people_booked: number;
  reservation_count: number;
  total_sales: number;
  image_url: string | null;
}

export interface ReservationsPerTourRow {
  tour_id: number;
  tour_name: string;
  destination: string;
  confirmed_reservations: number;
  people_booked: number;
  pending_reservations: number;
  cancelled_reservations: number;
  remaining_capacity: number;
}
