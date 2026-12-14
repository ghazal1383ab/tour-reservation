from datetime import date
from fastapi import APIRouter, Depends, HTTPException, status
from psycopg2.extras import RealDictCursor
from app.database import get_db
from app.dependencies import get_current_user
from app.schemas import ReservationCreate, ReservationResponse, MessageResponse

router = APIRouter(prefix="/reservations", tags=["Reservations"])

RESERVATION_SELECT = """SELECT r.reservationid, r.tourid, t.tourname, t.destination,
       r.numberofpeople, r.totalprice, r.reservationdate, r.status,
       p.paymentmethod, p.paymentstatus
       FROM travelerreservations tr
       JOIN reservations r ON r.reservationid = tr.reservationid
       JOIN tours t ON t.tourid = r.tourid
       LEFT JOIN payments p ON p.reservationid = r.reservationid"""


def serialize_reservation(row):
    return {
        "reservation_id": row["reservationid"], "tour_id": row["tourid"],
        "tour_name": row["tourname"], "destination": row["destination"],
        "number_of_people": row["numberofpeople"], "total_price": row["totalprice"],
        "reservation_date": row["reservationdate"], "status": row["status"],
        "payment_method": row["paymentmethod"], "payment_status": row["paymentstatus"],
    }


@router.post("", response_model=ReservationResponse, status_code=status.HTTP_201_CREATED)
def create_reservation(
    data: ReservationCreate,
    current_user=Depends(get_current_user),
    connection=Depends(get_db),
):
    try:
        with connection.cursor(cursor_factory=RealDictCursor) as cursor:
            # Locking the tour row prevents two simultaneous bookings from overselling seats.
            cursor.execute(
                """SELECT tourid, tourname, destination, startdate, price, maxparticipants
                   FROM tours WHERE tourid = %s FOR UPDATE""",
                (data.tour_id,),
            )
            tour = cursor.fetchone()
            if tour is None:
                raise HTTPException(status_code=404, detail="Tour not found")
            if tour["startdate"] < date.today():
                raise HTTPException(status_code=400, detail="This tour departure date has already passed")
            if tour["maxparticipants"] < data.number_of_people:
                raise HTTPException(status_code=400, detail=f"Only {tour['maxparticipants']} seats are available")

            total_price = tour["price"] * data.number_of_people
            cursor.execute(
                """INSERT INTO reservations (tourid, numberofpeople, totalprice, status)
                   VALUES (%s, %s, %s, 'Confirmed') RETURNING reservationid, reservationdate, status""",
                (data.tour_id, data.number_of_people, total_price),
            )
            reservation = cursor.fetchone()
            reservation_id = reservation["reservationid"]

            cursor.execute(
                "INSERT INTO travelerreservations (travelerid, reservationid) VALUES (%s, %s)",
                (current_user["travelerid"], reservation_id),
            )
            # This follows the original project behavior: payment is recorded as Completed.
            # Replace this simulated payment with a real payment gateway before production.
            cursor.execute(
                """INSERT INTO payments
                   (reservationid, paymentdate, amount, paymentmethod, paymentstatus)
                   VALUES (%s, CURRENT_DATE, %s, %s, 'Completed')""",
                (reservation_id, total_price, data.payment_method),
            )
            cursor.execute(
                "UPDATE tours SET maxparticipants = maxparticipants - %s WHERE tourid = %s",
                (data.number_of_people, data.tour_id),
            )
            cursor.execute(
                RESERVATION_SELECT + " WHERE tr.travelerid = %s AND r.reservationid = %s",
                (current_user["travelerid"], reservation_id),
            )
            result = serialize_reservation(cursor.fetchone())
        connection.commit()
        return result
    except HTTPException:
        connection.rollback()
        raise
    except Exception:
        connection.rollback()
        raise HTTPException(status_code=500, detail="Could not create reservation")


@router.get("", response_model=list[ReservationResponse])
def my_reservations(current_user=Depends(get_current_user), connection=Depends(get_db)):
    with connection.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            RESERVATION_SELECT + " WHERE tr.travelerid = %s ORDER BY r.reservationdate DESC, r.reservationid DESC",
            (current_user["travelerid"],),
        )
        return [serialize_reservation(row) for row in cursor.fetchall()]


@router.get("/{reservation_id}", response_model=ReservationResponse)
def get_my_reservation(reservation_id: int, current_user=Depends(get_current_user), connection=Depends(get_db)):
    with connection.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            RESERVATION_SELECT + " WHERE tr.travelerid = %s AND r.reservationid = %s",
            (current_user["travelerid"], reservation_id),
        )
        row = cursor.fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return serialize_reservation(row)


@router.post("/{reservation_id}/cancel", response_model=MessageResponse)
def cancel_my_reservation(reservation_id: int, current_user=Depends(get_current_user), connection=Depends(get_db)):
    try:
        with connection.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                """SELECT r.reservationid, r.tourid, r.numberofpeople, r.status
                   FROM travelerreservations tr
                   JOIN reservations r ON r.reservationid = tr.reservationid
                   WHERE tr.travelerid = %s AND r.reservationid = %s FOR UPDATE OF r""",
                (current_user["travelerid"], reservation_id),
            )
            reservation = cursor.fetchone()
            if reservation is None:
                raise HTTPException(status_code=404, detail="Reservation not found")
            if reservation["status"] != "Confirmed":
                raise HTTPException(status_code=400, detail="Only confirmed reservations can be cancelled")

            cursor.execute("SELECT tourid FROM tours WHERE tourid = %s FOR UPDATE", (reservation["tourid"],))
            cursor.execute(
                "UPDATE tours SET maxparticipants = maxparticipants + %s WHERE tourid = %s",
                (reservation["numberofpeople"], reservation["tourid"]),
            )
            cursor.execute("UPDATE reservations SET status = 'Cancelled' WHERE reservationid = %s", (reservation_id,))
            cursor.execute("UPDATE payments SET paymentstatus = 'Cancelled' WHERE reservationid = %s", (reservation_id,))
        connection.commit()
        return {"message": "Reservation cancelled and seats returned to tour capacity"}
    except HTTPException:
        connection.rollback()
        raise
    except Exception:
        connection.rollback()
        raise HTTPException(status_code=500, detail="Could not cancel reservation")
