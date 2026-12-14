from fastapi import APIRouter, Depends
from psycopg2.extras import RealDictCursor
from app.database import get_db

router = APIRouter(prefix="/reports", tags=["Sales and Reports"])

SALES_BASE = """FROM reservations r
JOIN tours t ON t.tourid = r.tourid
JOIN payments p ON p.reservationid = r.reservationid
WHERE r.status = 'Confirmed' AND p.paymentstatus = 'Completed'"""


@router.get("/revenue")
def total_revenue(connection=Depends(get_db)):
    with connection.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute("SELECT COALESCE(SUM(p.amount), 0) AS total_revenue, COUNT(*) AS completed_payments FROM payments p JOIN reservations r ON r.reservationid = p.reservationid WHERE p.paymentstatus = 'Completed' AND r.status = 'Confirmed'")
        return cursor.fetchone()


@router.get("/sales")
def sales_by_tour(connection=Depends(get_db)):
    query = """SELECT t.tourid AS tour_id, t.tourname AS tour_name,
                      t.destination,
                      COUNT(DISTINCT r.reservationid) AS reservation_count,
                      COALESCE(SUM(r.numberofpeople), 0) AS people_booked,
                      COALESCE(SUM(p.amount), 0) AS total_sales
               """ + SALES_BASE + """
               GROUP BY t.tourid, t.tourname, t.destination
               ORDER BY total_sales DESC, people_booked DESC, t.tourid ASC"""
    with connection.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(query)
        return cursor.fetchall()


@router.get("/best-selling")
def best_selling_tour(connection=Depends(get_db)):
    query = """SELECT t.tourid AS tour_id, t.tourname AS tour_name,
                      t.destination,
                      COUNT(DISTINCT r.reservationid) AS reservation_count,
                      COALESCE(SUM(r.numberofpeople), 0) AS people_booked,
                      COALESCE(SUM(p.amount), 0) AS total_sales
               """ + SALES_BASE + """
               GROUP BY t.tourid, t.tourname, t.destination
               ORDER BY people_booked DESC, total_sales DESC, t.tourid ASC
               LIMIT 1"""
    with connection.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(query)
        return cursor.fetchone() or {"message": "No completed sales found"}


@router.get("/reservations-per-tour")
def reservations_per_tour(connection=Depends(get_db)):
    query = """SELECT t.tourid AS tour_id, t.tourname AS tour_name,
                      t.destination,
                      COUNT(r.reservationid) FILTER (WHERE r.status = 'Confirmed') AS confirmed_reservations,
                      COALESCE(SUM(r.numberofpeople) FILTER (WHERE r.status = 'Confirmed'), 0) AS people_booked,
                      COUNT(r.reservationid) FILTER (WHERE r.status = 'Pending') AS pending_reservations,
                      COUNT(r.reservationid) FILTER (WHERE r.status = 'Cancelled') AS cancelled_reservations,
                      t.maxparticipants AS remaining_capacity
               FROM tours t
               LEFT JOIN reservations r ON r.tourid = t.tourid
               GROUP BY t.tourid, t.tourname, t.destination, t.maxparticipants
               ORDER BY confirmed_reservations DESC, people_booked DESC, t.tourid ASC"""
    with connection.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(query)
        return cursor.fetchall()


@router.get("/summary")
def dashboard_summary(connection=Depends(get_db)):
    with connection.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute("SELECT COUNT(*) AS tours_count FROM tours")
        tours_count = cursor.fetchone()["tours_count"]
        cursor.execute("SELECT COUNT(*) AS travelers_count FROM travelers")
        travelers_count = cursor.fetchone()["travelers_count"]
        cursor.execute("SELECT COUNT(*) AS confirmed_reservations FROM reservations WHERE status = 'Confirmed'")
        confirmed = cursor.fetchone()["confirmed_reservations"]
        cursor.execute("SELECT COALESCE(SUM(p.amount), 0) AS total_revenue FROM payments p JOIN reservations r ON r.reservationid = p.reservationid WHERE p.paymentstatus = 'Completed' AND r.status = 'Confirmed'")
        revenue = cursor.fetchone()["total_revenue"]
    return {
        "tours_count": tours_count,
        "travelers_count": travelers_count,
        "confirmed_reservations": confirmed,
        "total_revenue": revenue,
    }
