from db import get_connection


def total_revenue():

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    query = """
        SELECT
            COALESCE(SUM(Amount), 0)
        FROM Payments
        WHERE PaymentStatus = 'Completed';
    """

    try:

        cursor.execute(query)

        result = cursor.fetchone()

        print("\n========== Total Revenue ==========\n")
        print(f"Total Revenue: {result[0]}")

    except Exception as error:

        print("\nFailed to load total revenue.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()


def best_selling_tour():

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    query = """
        SELECT
            t.TourID,
            t.TourName,
            t.Destination,
            SUM(r.NumberOfPeople) AS total_people

        FROM Reservations r

        JOIN Tours t
            ON r.TourID = t.TourID

        WHERE r.Status = 'Confirmed'

        GROUP BY
            t.TourID,
            t.TourName,
            t.Destination

        ORDER BY total_people DESC

        LIMIT 1;
    """

    try:

        cursor.execute(query)

        result = cursor.fetchone()

        print("\n========== Best Selling Tour ==========\n")

        if result is None:

            print("No confirmed reservations found.")
            return

        print(f"Tour ID: {result[0]}")
        print(f"Tour Name: {result[1]}")
        print(f"Destination: {result[2]}")
        print(f"People Booked: {result[3]}")

    except Exception as error:

        print("\nFailed to load best selling tour.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()


def remaining_capacity():

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    query = """
        SELECT
            TourID,
            TourName,
            Destination,
            MaxParticipants

        FROM Tours

        ORDER BY TourID;
    """

    try:

        cursor.execute(query)

        tours = cursor.fetchall()

        print("\n========== Remaining Capacity ==========\n")

        if len(tours) == 0:

            print("No tours found.")
            return

        for tour in tours:

            print(f"Tour ID: {tour[0]}")
            print(f"Tour Name: {tour[1]}")
            print(f"Destination: {tour[2]}")
            print(f"Remaining Capacity: {tour[3]}")

            print("-" * 40)

    except Exception as error:

        print("\nFailed to load remaining capacity.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()


def reservations_per_tour():

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    query = """
        SELECT
            t.TourID,
            t.TourName,
            t.Destination,

            COUNT(
                CASE
                    WHEN r.Status = 'Confirmed'
                    THEN r.ReservationID
                END
            ) AS total_reservations,

            COALESCE(
                SUM(
                    CASE
                        WHEN r.Status = 'Confirmed'
                        THEN r.NumberOfPeople
                        ELSE 0
                    END
                ),
                0
            ) AS total_people

        FROM Tours t

        LEFT JOIN Reservations r
            ON t.TourID = r.TourID

        GROUP BY
            t.TourID,
            t.TourName,
            t.Destination

        ORDER BY t.TourID;
    """

    try:

        cursor.execute(query)

        results = cursor.fetchall()

        print("\n========== Reservations Per Tour ==========\n")

        if len(results) == 0:

            print("No tours found.")
            return

        for result in results:

            print(f"Tour ID: {result[0]}")
            print(f"Tour Name: {result[1]}")
            print(f"Destination: {result[2]}")
            print(f"Confirmed Reservations: {result[3]}")
            print(f"Total People: {result[4]}")

            print("-" * 40)

    except Exception as error:

        print("\nFailed to load reservations per tour.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()
