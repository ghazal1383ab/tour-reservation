# Tour Reservation API (FastAPI)

This API uses the existing PostgreSQL tables and the existing `psycopg2` connection. The original console files are retained; the web API is in `app/`.

## 1. Install

Use a virtual environment and install dependencies:

```bash
python -m venv .venv
# Windows PowerShell
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Copy `.env.example` to `.env`, fill in your database password, and set a long random `JWT_SECRET_KEY`. The project loads `.env` automatically. Alternatively, set environment variables in PowerShell:

```powershell
$env:DB_NAME="tour-reservation"
$env:DB_USER="postgres"
$env:DB_PASSWORD="YOUR_POSTGRES_PASSWORD"
$env:DB_HOST="localhost"
$env:DB_PORT="5432"
$env:JWT_SECRET_KEY="PASTE_A_LONG_RANDOM_SECRET_HERE"
$env:CORS_ORIGINS="http://localhost:3000,http://localhost:5173"
```

Then start the API from the project root:

```bash
uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs` for interactive API documentation.

## 2. Existing database

The supplied SQL schema already contains `travelers.password_hash`; no new table is required. Existing traveler rows have a NULL password hash. To activate an existing account, call `POST /api/auth/register` using that traveler's existing email and exact passport number, then choose a password. New travelers can also register with the same endpoint.

## 3. Main endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register or activate a legacy traveler |
| POST | `/api/auth/login` | No | Login and receive JWT |
| GET | `/api/auth/me` | Yes | Current account |
| GET | `/api/tours` | No | List, filter and sort tours |
| GET | `/api/tours/{tour_id}` | No | Tour details |
| POST | `/api/reservations` | Yes | Book a tour for the logged-in user |
| GET | `/api/reservations` | Yes | Current user's reservations |
| GET | `/api/reservations/{reservation_id}` | Yes | One of the current user's reservations |
| POST | `/api/reservations/{reservation_id}/cancel` | Yes | Cancel own confirmed reservation |
| GET | `/api/reports/summary` | No | Dashboard summary |
| GET | `/api/reports/revenue` | No | Total completed-payment revenue |
| GET | `/api/reports/sales` | No | Tours sorted by sales amount (highest first) |
| GET | `/api/reports/best-selling` | No | Top tour by confirmed people booked |
| GET | `/api/reports/reservations-per-tour` | No | Reservation statistics sorted by confirmed people |

### Example login body

```json
{
  "email": "ali1@example.com",
  "password": "YourPassword123"
}
```

Use the returned `access_token` in the header for protected endpoints:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### Example booking body

```json
{
  "tour_id": 10,
  "number_of_people": 2,
  "payment_method": "Card"
}
```

### Tour sorting/filtering

`GET /api/tours?destination=تهران&max_price=5000000&sort_by=price&order=asc`

Allowed `sort_by`: `start_date`, `price`, `name`, `remaining_capacity`. Allowed `order`: `asc`, `desc`.

## 4. Important behavior and limitations

- `tours.maxparticipants` is treated as the **remaining capacity**, because the original console code subtracts booked seats from this column. The API locks the tour row during booking, checks capacity and decrements it in the same transaction.
- Booking writes a Confirmed reservation and a Completed payment in one database transaction, matching the original project's simulated payment behavior. **This is not a real payment gateway.** Connect a payment provider and confirm payment server-side before using real money.
- Cancelling a confirmed reservation restores the seats and changes payment status to Cancelled, matching the original console cancellation logic. It does not process a real refund.
- Sales reports include only Confirmed reservations with Completed payments. The best-selling endpoint ranks by number of people booked; the sales endpoint ranks by payment amount.
- There is no role/admin column in the supplied schema. Therefore this first API version does not claim to implement administrator authorization or expose admin write endpoints.
- Password hashes are generated with Argon2. Passwords are never returned by API responses.
- Before deployment, use HTTPS, rotate database credentials if they were previously shared, keep secrets out of source control, restrict CORS to the real frontend origin, and add rate limiting/monitoring.
