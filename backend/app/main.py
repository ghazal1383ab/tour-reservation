from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import CORS_ORIGINS, JWT_SECRET_KEY, DB_PASSWORD
from app.routers import auth, tours, reservations, reports

if not DB_PASSWORD:
    raise RuntimeError("DB_PASSWORD is missing. Set it in your environment before starting the API.")
if not JWT_SECRET_KEY or len(JWT_SECRET_KEY) < 32 or "CHANGE" in JWT_SECRET_KEY.upper():
    raise RuntimeError("JWT_SECRET_KEY is missing or unsafe. Set a long random secret in your environment.")

app = FastAPI(
    title="Tour Reservation API",
    description="REST API for the existing PostgreSQL tour reservation project.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(tours.router, prefix="/api")
app.include_router(reservations.router, prefix="/api")
app.include_router(reports.router, prefix="/api")


@app.get("/")
def root():
    return {"message": "Tour Reservation API is running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
