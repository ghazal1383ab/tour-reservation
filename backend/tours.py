from db import get_connection
from payment import process_payment


def display_tours(tours):

    if len(tours) == 0:
        print("\nNo tours found.")
        return

    print("\n========== Tour List ==========\n")

    for tour in tours:

        print(f"ID: {tour[0]}")
        print(f"Name: {tour[1]}")
        print(f"Destination: {tour[2]}")
        print(f"Start Date: {tour[3]}")
        print(f"End Date: {tour[4]}")
        print(f"Price: {tour[5]}")
        print(f"Capacity: {tour[6]}")
        print(f"Duration: {tour[7]} Days")
        print("-" * 40)


def ask_for_booking():

    choice = input("\nDo you want to book a tour? (Y/N): ")

    if choice.upper() != "Y":
        return

    tour_id = input("Enter Tour ID: ")
    traveler_id = input("Enter Traveler ID: ")

    try:
        number_of_people = int(
            input("Enter Number of People: ")
        )
    except ValueError:
        print("\nPlease enter a valid number.")
        return

    if number_of_people <= 0:
        print("\nNumber of people must be greater than 0.")
        return

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    try:

        # -----------------------------
        # Check Traveler
        # -----------------------------

        traveler_query = """
            SELECT TravelerID
            FROM Travelers
            WHERE TravelerID = %s;
        """

        cursor.execute(
            traveler_query,
            (traveler_id,)
        )

        traveler = cursor.fetchone()

        if traveler is None:
            print("\nTraveler not found.")
            return

        print("\nTraveler found.")

        # -----------------------------
        # Get Tour
        # -----------------------------

        tour_query = """
            SELECT
                TourID,
                TourName,
                Destination,
                Price,
                MaxParticipants
            FROM Tours
            WHERE TourID = %s
            FOR UPDATE;
        """

        cursor.execute(
            tour_query,
            (tour_id,)
        )

        tour = cursor.fetchone()

        if tour is None:
            print("\nTour not found.")
            return

        tour_id_db = tour[0]
        tour_name = tour[1]
        destination = tour[2]
        price = tour[3]
        capacity = tour[4]

        print("\nTour found.")
        print(f"Tour: {tour_name}")
        print(f"Destination: {destination}")
        print(f"Price per person: {price}")
        print(f"Available Capacity: {capacity}")

        # -----------------------------
        # Check Capacity
        # -----------------------------

        if capacity <= 0:
            print("\nSorry, this tour is full.")
            return

        if number_of_people > capacity:
            print("\nNot enough capacity.")
            print(f"Available seats: {capacity}")
            return

        # -----------------------------
        # Calculate Total Price
        # -----------------------------

        total_price = price * number_of_people

        print("\n========== Booking Information ==========")
        print(f"Tour: {tour_name}")
        print(f"Destination: {destination}")
        print(f"Number of People: {number_of_people}")
        print(f"Price per Person: {price}")
        print(f"Total Price: {total_price}")

        # -----------------------------
        # Create Reservation
        # -----------------------------

        reservation_query = """
            INSERT INTO Reservations
                (
                    TourID,
                    NumberOfPeople,
                    TotalPrice,
                    Status
                )
            VALUES
                (
                    %s,
                    %s,
                    %s,
                    'Pending'
                )
            RETURNING ReservationID;
        """

        cursor.execute(
            reservation_query,
            (
                tour_id_db,
                number_of_people,
                total_price
            )
        )

        reservation = cursor.fetchone()

        reservation_id = reservation[0]

        print("\nReservation created.")
        print(f"Reservation ID: {reservation_id}")

        # -----------------------------
        # Connect Traveler to Reservation
        # -----------------------------

        traveler_reservation_query = """
            INSERT INTO TravelerReservations
                (
                    TravelerID,
                    ReservationID
                )
            VALUES
                (
                    %s,
                    %s
                );
        """

        cursor.execute(
            traveler_reservation_query,
            (
                traveler_id,
                reservation_id
            )
        )

        print("Traveler reservation created.")

        # -----------------------------
        # Payment
        # -----------------------------

        payment_method = process_payment(total_price)

        if payment_method is None:

            print("\nPayment cancelled.")

            connection.rollback()

            return

        # -----------------------------
        # Save Payment
        # -----------------------------

        payment_query = """
            INSERT INTO Payments
                (
                    ReservationID,
                    PaymentDate,
                    Amount,
                    PaymentMethod,
                    PaymentStatus
                )
            VALUES
                (
                    %s,
                    CURRENT_DATE,
                    %s,
                    %s,
                    'Completed'
                );
        """

        cursor.execute(
            payment_query,
            (
                reservation_id,
                total_price,
                payment_method
            )
        )

        print("\nPayment saved successfully.")

        # -----------------------------
        # Decrease Capacity
        # -----------------------------

        update_capacity_query = """
            UPDATE Tours
            SET MaxParticipants =
                MaxParticipants - %s
            WHERE TourID = %s
              AND MaxParticipants >= %s
            RETURNING MaxParticipants;
        """

        cursor.execute(
            update_capacity_query,
            (
                number_of_people,
                tour_id_db,
                number_of_people
            )
        )

        updated_tour = cursor.fetchone()

        if updated_tour is None:

            print("\nNot enough capacity.")

            connection.rollback()

            return

        remaining_capacity = updated_tour[0]

        # -----------------------------
        # Confirm Reservation
        # -----------------------------

        update_reservation_query = """
            UPDATE Reservations
            SET Status = 'Confirmed'
            WHERE ReservationID = %s;
        """

        cursor.execute(
            update_reservation_query,
            (reservation_id,)
        )

        # -----------------------------
        # Commit
        # -----------------------------

        connection.commit()

        print("\n===================================")
        print("Booking completed successfully.")
        print("===================================")

        print(f"Reservation ID: {reservation_id}")
        print(f"Tour: {tour_name}")
        print(f"Destination: {destination}")
        print(f"Number Of People: {number_of_people}")
        print(f"Price Per Person: {price}")
        print(f"Total Price: {total_price}")
        print(f"Payment Method: {payment_method}")
        print("Payment Status: Completed")
        print("Reservation Status: Confirmed")
        print(f"Remaining Capacity: {remaining_capacity}")

    except Exception as error:

        connection.rollback()

        print("\nBooking failed.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()


def show_all_tours():

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    query = """
        SELECT
            TourID,
            TourName,
            Destination,
            StartDate,
            EndDate,
            Price,
            MaxParticipants,
            DurationDays
        FROM Tours
        ORDER BY TourID;
    """

    cursor.execute(query)
    tours = cursor.fetchall()
    display_tours(tours)
    cursor.close()
    connection.close()


def search_by_destination():

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    destination = input("\nEnter Destination: ")

    query = """
        SELECT
            TourID,
            TourName,
            Destination,
            StartDate,
            EndDate,
            Price,
            MaxParticipants,
            DurationDays
        FROM Tours
        WHERE Destination = %s
        ORDER BY TourID;
    """

    cursor.execute(query, (destination,))

    tours = cursor.fetchall()
    display_tours(tours)
    if len(tours) > 0:
        ask_for_booking()
    cursor.close()
    connection.close()


def search_by_price():

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    try:

        max_price = float(input("\nEnter Maximum Price: "))

    except ValueError:

        print("\nInvalid price.")

        cursor.close()
        connection.close()
        return

    query = """
        SELECT
            TourID,
            TourName,
            Destination,
            StartDate,
            EndDate,
            Price,
            MaxParticipants,
            DurationDays
        FROM Tours
        WHERE Price <= %s
        ORDER BY Price;
    """

    cursor.execute(query, (max_price,))

    tours = cursor.fetchall()

    display_tours(tours)
    if len(tours) > 0:
        ask_for_booking()
    cursor.close()
    connection.close()


def search_by_date():

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    start_date = input("\nEnter Start Date (YYYY-MM-DD): ")

    query = """
        SELECT
            TourID,
            TourName,
            Destination,
            StartDate,
            EndDate,
            Price,
            MaxParticipants,
            DurationDays
        FROM Tours
        WHERE StartDate = %s
        ORDER BY StartDate;
    """

    cursor.execute(query, (start_date,))

    tours = cursor.fetchall()

    display_tours(tours)
    if len(tours) > 0:
        ask_for_booking()
    cursor.close()
    connection.close()


def view_tour_details():

    tour_id = input("\nEnter Tour ID: ")

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    query = """
        SELECT
            TourID,
            TourName,
            Destination,
            StartDate,
            EndDate,
            Price,
            MaxParticipants,
            DurationDays
        FROM Tours
        WHERE TourID = %s;
    """

    try:
        cursor.execute(query, (tour_id,))

        tour = cursor.fetchone()

        if tour is None:
            print("\nTour not found.")
            return

        print("\n========== Tour Details ==========\n")

        print(f"Tour ID: {tour[0]}")
        print(f"Tour Name: {tour[1]}")
        print(f"Destination: {tour[2]}")
        print(f"Start Date: {tour[3]}")
        print(f"End Date: {tour[4]}")
        print(f"Price: {tour[5]}")
        print(f"Available Capacity: {tour[6]}")
        print(f"Duration: {tour[7]} Days")

        print("\n----------------------------------")

        choice = input("\nDo you want to book this tour? (Y/N): ")

        if choice.upper() == "Y":
            ask_for_booking()

    except Exception as error:

        print("\nFailed to show tour details.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()
