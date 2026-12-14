# Prompt for generating the Tour Reservation website frontend

Build a complete, polished, responsive, production-minded frontend for a Tour Reservation System. The backend already exists and is implemented with FastAPI + PostgreSQL. **Do not create a mock backend, do not replace the API with localStorage, and do not invent endpoints.** Connect the UI to the real API described below.

## Technology and implementation

- Use React with TypeScript and a modern, maintainable component structure.
- Use a clean component library or Tailwind CSS for styling; keep the design consistent.
- Use React Router for navigation and a typed API client (fetch or Axios).
- Use environment variable `VITE_API_BASE_URL`, defaulting during local development to `http://127.0.0.1:8000/api`.
- Keep API calls, authentication state, reusable components, pages, and types in separate modules.
- All forms must have client-side validation and display backend validation errors clearly.
- Show loading, empty, success, and error states. Prevent duplicate form submissions.
- Do not display fake sales numbers, fake tours, fake users, or fake reservation records. Render data returned by the API.

## Backend API contract

Base URL: `http://127.0.0.1:8000/api`

Authentication:
- `POST /auth/register` body: `{ "first_name": string, "last_name": string, "email": string, "passport_number": string, "phone_number": string | null, "password": string }`
- `POST /auth/login` body: `{ "email": string, "password": string }`
- Both return `{ "access_token": string, "token_type": "bearer", "user": { "traveler_id": number, "first_name": string, "last_name": string, "email": string, "phone_number": string | null } }`.
- `GET /auth/me` returns the current user.
- Store the token in a centralized auth service and attach `Authorization: Bearer <token>` to protected requests. On 401, clear the session and redirect to login. Never put passwords in URLs or logs.

Tours:
- `GET /tours` supports `destination`, `max_price`, `sort_by` (`start_date`, `price`, `name`, `remaining_capacity`) and `order` (`asc`, `desc`).
- Each tour has: `tour_id`, `tour_name`, `destination`, `start_date`, `end_date`, `price`, `remaining_capacity`, `duration_days`.
- `GET /tours/{tour_id}` returns one tour.

Reservations (JWT required):
- `POST /reservations` body: `{ "tour_id": number, "number_of_people": number, "payment_method": string }`.
- `GET /reservations` returns the logged-in user's reservations.
- `GET /reservations/{reservation_id}` returns one of that user's reservations.
- `POST /reservations/{reservation_id}/cancel` cancels that user's confirmed reservation.
- Reservation data includes `reservation_id`, `tour_id`, `tour_name`, `destination`, `number_of_people`, `total_price`, `reservation_date`, `status`, `payment_method`, `payment_status`.

Reports:
- `GET /reports/summary`: `tours_count`, `travelers_count`, `confirmed_reservations`, `total_revenue`.
- `GET /reports/revenue`: total completed-payment revenue.
- `GET /reports/sales`: tour sales sorted from highest to lowest; each row includes `tour_id`, `tour_name`, `destination`, `reservation_count`, `people_booked`, `total_sales`.
- `GET /reports/best-selling`: the top tour by number of people booked.
- `GET /reports/reservations-per-tour`: reservation counts, people booked, pending/cancelled counts and remaining capacity, sorted by confirmed reservations descending.

## Required pages and behavior

1. **Login**: email and password; submit to the real login endpoint; show errors; redirect after success.
2. **Register / Activate account**: collect the fields required by the register endpoint. Explain that existing legacy accounts with no password are activated by entering the same email and passport number already stored in the database. Do not imply email verification exists.
3. **Dashboard**: load summary metrics from `/reports/summary`; show links/cards to tours, bookings and reports.
4. **Tours**: fetch tours from the API; support destination search, max-price filtering, sorting; show price, dates, duration and remaining seats. Each tour card must have a working “View details” and “Book this tour” action.
5. **Tour details**: fetch `/tours/{tour_id}`; show tour details and a booking CTA.
6. **Booking**: require login; select number of people and payment method; validate against remaining capacity; POST to `/reservations`; show the returned reservation ID and details. Do not claim that a real card charge is processed: the current backend records a simulated Completed payment.
7. **My reservations**: fetch `/reservations`; sort newest first as returned; display status and payment status. Add a working “View details” action and a cancellation action for confirmed bookings. Ask for confirmation before cancellation, then refresh data.
8. **Sales report**: fetch `/reports/sales`; show a sorted table and a chart. The first row is the highest sales amount.
9. **Best-selling tour**: fetch `/reports/best-selling`; visibly distinguish the top tour and provide a link to its details.
10. **Reservations per tour**: fetch `/reports/reservations-per-tour`; show sorted data with confirmed reservations, people booked, pending/cancelled reservations and remaining seats.
11. **Revenue**: fetch `/reports/revenue` and display the returned total.

## Navigation and interaction requirements

- Provide a clear navigation bar/sidebar with Dashboard, Tours, My Reservations, Sales Reports, and Account/Login.
- Every “Book” or “Reserve” CTA across the site must navigate to the same booking flow for the selected tour. Preserve the selected `tour_id` during navigation.
- Every report table row that references a tour should link to that tour's details page.
- Every page must have working navigation, forms, filters, sorting, buttons, and error handling. No decorative controls that do nothing.
- Protected pages must redirect unauthenticated visitors to login and then return them to the intended page after successful login.
- Use accessible labels, keyboard navigation, semantic HTML, responsive tables/cards, and readable contrast.
- Use a professional travel-booking visual language: clean layout, restrained colors, strong typography, high-quality but optimized travel imagery, clear status chips, and generous spacing. Avoid clutter and generic template appearance.

## Important constraints

- The database schema has no role/admin field. Do not invent admin permissions or expose admin-only functionality in the UI.
- `remaining_capacity` is the current available-seat count supplied by the backend.
- Sales reports count only Confirmed reservations with Completed payments. The best-selling metric ranks by number of people booked; the sales list ranks by total sales amount.
- The backend currently simulates payment completion and cancellation; clearly label this as a demo payment flow where appropriate.
- Deliver the complete runnable frontend source, `.env.example`, setup instructions, and a concise list of API endpoints used. Do not modify the backend contract.
