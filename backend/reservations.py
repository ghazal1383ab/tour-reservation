from db import get_connection


def show_my_reservations():

    traveler_id = input("\nEnter Traveler ID: ")

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    query = """
        SELECT
            r.ReservationID,
            t.TourName,
            t.Destination,
            t.StartDate,
            t.EndDate,
            t.Price,
            r.NumberOfPeople,
            r.TotalPrice,
            r.ReservationDate,
            r.Status,
            p.PaymentMethod,
            p.PaymentStatus
        FROM TravelerReservations tr

        JOIN Reservations r
            ON tr.ReservationID = r.ReservationID

        JOIN Tours t
            ON r.TourID = t.TourID

        LEFT JOIN Payments p
            ON r.ReservationID = p.ReservationID

        WHERE tr.TravelerID = %s

        ORDER BY r.ReservationID;
    """

    try:

        cursor.execute(query, (traveler_id,))

        reservations = cursor.fetchall()

        if len(reservations) == 0:

            print("\nNo reservations found.")

        else:

            print("\n========== My Reservations ==========\n")

            for reservation in reservations:

                print(f"Reservation ID: {reservation[0]}")
                print(f"Tour: {reservation[1]}")
                print(f"Destination: {reservation[2]}")
                print(f"Start Date: {reservation[3]}")
                print(f"End Date: {reservation[4]}")
                print(f"Price Per Person: {reservation[5]}")
                print(f"Number Of People: {reservation[6]}")
                print(f"Total Price: {reservation[7]}")
                print(f"Reservation Date: {reservation[8]}")
                print(f"Reservation Status: {reservation[9]}")
                print(f"Payment Method: {reservation[10]}")
                print(f"Payment Status: {reservation[11]}")

                print("-" * 40)

    except Exception as error:

        print("\nFailed to load reservations.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()


def cancel_reservation():

    traveler_id = input("\nEnter Traveler ID: ")
    reservation_id = input("Enter Reservation ID: ")

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    try:

        # پیدا کردن رزرو و بررسی اینکه متعلق به این مسافر است
        reservation_query = """
            SELECT
                r.ReservationID,
                r.TourID,
                r.NumberOfPeople,
                r.TotalPrice,
                r.Status,
                t.TourName,
                t.Destination
            FROM TravelerReservations tr

            JOIN Reservations r
                ON tr.ReservationID = r.ReservationID

            JOIN Tours t
                ON r.TourID = t.TourID

            WHERE tr.TravelerID = %s
              AND r.ReservationID = %s

            FOR UPDATE;
        """

        cursor.execute(
            reservation_query,
            (
                traveler_id,
                reservation_id
            )
        )

        reservation = cursor.fetchone()

        # اگر رزرو پیدا نشد
        if reservation is None:

            print("\nReservation not found.")

            connection.rollback()
            return

        reservation_id_db = reservation[0]
        tour_id = reservation[1]
        number_of_people = reservation[2]
        total_price = reservation[3]
        status = reservation[4]
        tour_name = reservation[5]
        destination = reservation[6]

        print("\n========== Reservation Information ==========")

        print(f"Reservation ID: {reservation_id_db}")
        print(f"Tour: {tour_name}")
        print(f"Destination: {destination}")
        print(f"Number Of People: {number_of_people}")
        print(f"Total Price: {total_price}")
        print(f"Status: {status}")

        # بررسی وضعیت رزرو
        if status == "Cancelled":

            print("\nThis reservation is already cancelled.")

            connection.rollback()
            return

        if status != "Confirmed":

            print("\nOnly confirmed reservations can be cancelled.")

            connection.rollback()
            return

        # تایید نهایی از کاربر
        choice = input(
            "\nAre you sure you want to cancel this reservation? (Y/N): "
        )

        if choice.upper() != "Y":

            print("\nCancellation cancelled.")

            connection.rollback()
            return

        # افزایش ظرفیت تور
        update_capacity_query = """
            UPDATE Tours
            SET MaxParticipants =
                MaxParticipants + %s
            WHERE TourID = %s;
        """

        cursor.execute(
            update_capacity_query,
            (
                number_of_people,
                tour_id
            )
        )

        # تغییر وضعیت رزرو
        update_reservation_query = """
            UPDATE Reservations
            SET Status = 'Cancelled'
            WHERE ReservationID = %s;
        """

        cursor.execute(
            update_reservation_query,
            (reservation_id_db,)
        )

        # تغییر وضعیت پرداخت
        update_payment_query = """
            UPDATE Payments
            SET PaymentStatus = 'Cancelled'
            WHERE ReservationID = %s;
        """

        cursor.execute(
            update_payment_query,
            (reservation_id_db,)
        )

        # ثبت تمام تغییرات
        connection.commit()

        print("\n===================================")
        print("Reservation cancelled successfully.")
        print("===================================")

        print(f"Reservation ID: {reservation_id_db}")
        print(f"Tour: {tour_name}")
        print(f"Number Of People: {number_of_people}")
        print(f"Total Price: {total_price}")
        print("Reservation Status: Cancelled")
        print("Payment Status: Cancelled")
        print(f"Returned Capacity: {number_of_people}")

    except Exception as error:

        connection.rollback()

        print("\nFailed to cancel reservation.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()
