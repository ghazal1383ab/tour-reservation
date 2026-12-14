# Travello — Integrated Tour Reservation Website

This package connects the supplied React + TypeScript frontend to the supplied FastAPI backend and the existing PostgreSQL schema.

## Project layout

- `frontend/` — React, TypeScript and Vite website.
- `backend/` — FastAPI application using the existing PostgreSQL database through `psycopg2`.
- `database/01_english_site_migration.sql` — non-destructive schema/content migration for the supplied database.
- `database/02_optional_demo_name_transliteration.sql` — optional transliteration of the eight sample traveler names only.
- `database/03_optional_demo_future_departures.sql` — optional future dates for the old sample tours.

The old Supabase/Vercel serverless API files have been removed from the frontend package. FastAPI is the only API implementation in this integrated project.

## 1. Back up the database first

In PowerShell, from a terminal where PostgreSQL tools are available:

```powershell
pg_dump -U postgres -h localhost -p 5432 -d tour-reservation -F c -f tour-reservation-backup.dump
```

If your database has a different name, replace `tour-reservation`.

## 2. Apply the database migration

Open `database/01_english_site_migration.sql` in pgAdmin Query Tool, select the existing `tour-reservation` database, and execute it.

The supplied database already has `travelers.password_hash`; the migration adds only the three tour-detail fields needed by the website (`image_url`, `description`, `highlights`), translates sample tour/accommodation/payment labels to English, and creates a login lookup index. It does not drop tables or delete reservations.

The supplied tour dates are all in the past as of December 2026. If those are demo records and you want them to appear as upcoming trips, review and optionally run `database/03_optional_demo_future_departures.sql`. Replace its sample dates with your real schedule before publishing.

`database/02_optional_demo_name_transliteration.sql` is optional and should only be run if traveler IDs 1–8 are still dummy/sample users. Do not run it against real customer records.

## 3. Demo login and legacy accounts

The migration creates this demo account if its email is not already present:

- Email: `demo@travello.com`
- Password: `TravelDemo2027!`

Change this password after first sign-in. This is a demo credential, not a production password.

Existing traveler records in the supplied database have an empty `password_hash`. They can activate their own account from the website's **Register** page by entering the exact email and passport number already stored for that traveler and choosing a new password. The API hashes the password; no plaintext password is stored in PostgreSQL.

## 4. Configure and run the backend

Open a terminal in `backend/`:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` and set your PostgreSQL password and a strong random JWT secret. Generate a secret with:

```powershell
py -c "import secrets; print(secrets.token_urlsafe(48))"
```

Set `CORS_ORIGINS` to the exact frontend origin(s), comma-separated. For local development, keep `http://localhost:5173`.

Start FastAPI:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Check `http://127.0.0.1:8000/health` and open API documentation at `http://127.0.0.1:8000/docs`.

## 5. Configure and run the frontend

Open a second terminal in `frontend/`:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

The local `.env` should contain:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## 6. Production deployment

1. Deploy the FastAPI backend to a server/platform that supports Python and PostgreSQL connectivity and exposes HTTPS.
2. Set backend environment variables (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `JWT_SECRET_KEY`, `CORS_ORIGINS`).
3. Set `CORS_ORIGINS` to the exact live website origin.
4. In the frontend hosting provider's environment settings, set `VITE_API_BASE_URL` to the public backend API URL ending in `/api` (for example `https://api.example.com/api`).
5. Rebuild and redeploy the frontend after changing `VITE_API_BASE_URL`.

The live website URL was not included with the uploaded archives, so the production origin and hosting-specific settings still need to be filled in after you send that address.

## API routes used by the website

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/tours`
- `GET /api/tours/{tour_id}`
- `POST /api/reservations`
- `GET /api/reservations`
- `GET /api/reservations/{reservation_id}`
- `POST /api/reservations/{reservation_id}/cancel`
- `GET /api/reports/summary`
- `GET /api/reports/revenue`
- `GET /api/reports/sales`
- `GET /api/reports/best-selling`
- `GET /api/reports/reservations-per-tour`

## Important notes

- The supplied UI is already written in English. Its page labels and navigation have been kept in English.
- The supplied database prices look like Toman-denominated values, while the generated frontend initially formatted them as USD. The integrated frontend now displays the existing numeric values as `Toman`; the database values are not converted. Confirm the unit before using real payments.
- Reservation checkout currently records a **simulated completed payment**. It does not charge a card or connect to a payment gateway. Do not present it as a live payment service until a real gateway is integrated.
- The current schema has no administrator/role column. Report pages are available to authenticated users; role-based admin permissions would require a separate design decision and migration.
- The original uploaded CLI project contained a database password hard-coded in its old `config.py`. Do not reuse that exposed password. Rotate the PostgreSQL password and keep credentials only in `.env` files that are never committed or uploaded.
- The application has been checked for Python syntax and source-level contract consistency. A live database connection, end-to-end browser test, and production deployment test could not be run because no database credentials/server or live website URL were supplied.
