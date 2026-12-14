from fastapi import APIRouter, Depends, HTTPException, Query
from psycopg2.extras import RealDictCursor
from app.database import get_db

router = APIRouter(prefix="/tours", tags=["Tours"])

TOUR_SELECT = """SELECT tourid, tourname, destination, startdate, enddate,
                         price, maxparticipants AS remaining_capacity, durationdays,
                         image_url, description, highlights
                  FROM tours"""


def serialize_tour(row):
    return {
        "tour_id": row["tourid"], "tour_name": row["tourname"],
        "destination": row["destination"], "start_date": row["startdate"],
        "end_date": row["enddate"], "price": row["price"],
        "remaining_capacity": row["remaining_capacity"], "duration_days": row["durationdays"],
        "image_url": row["image_url"],
        "description": row["description"],
        "highlights": row["highlights"],
    }


@router.get("")
def list_tours(
    destination: str | None = None,
    max_price: float | None = Query(default=None, ge=0),
    sort_by: str = Query(default="start_date", pattern="^(start_date|price|name|remaining_capacity)$"),
    order: str = Query(default="asc", pattern="^(asc|desc)$"),
    connection=Depends(get_db),
):
    sort_columns = {
        "start_date": "startdate", "price": "price",
        "name": "tourname", "remaining_capacity": "maxparticipants",
    }
    # Only upcoming departures are listed for new bookings. Historical trips remain
    # available to the reporting queries and existing reservation history.
    conditions, params = ["startdate >= CURRENT_DATE"], []
    if destination:
        conditions.append("destination ILIKE %s")
        params.append(f"%{destination}%")
    if max_price is not None:
        conditions.append("price <= %s")
        params.append(max_price)
    query = TOUR_SELECT
    if conditions:
        query += " WHERE " + " AND ".join(conditions)
    query += f" ORDER BY {sort_columns[sort_by]} {order.upper()}, tourid ASC"
    with connection.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(query, params)
        return [serialize_tour(row) for row in cursor.fetchall()]


@router.get("/{tour_id}")
def get_tour(tour_id: int, connection=Depends(get_db)):
    with connection.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(TOUR_SELECT + " WHERE tourid = %s", (tour_id,))
        row = cursor.fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Tour not found")
    return serialize_tour(row)
