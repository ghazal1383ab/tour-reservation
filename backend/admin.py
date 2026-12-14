from db import get_connection


def add_tour():

    print("\n========== Add Tour ==========")

    tour_name = input("Tour Name: ")
    destination = input("Destination: ")
    start_date = input("Start Date (YYYY-MM-DD): ")
    end_date = input("End Date (YYYY-MM-DD): ")
    price = input("Price Per Person: ")
    max_participants = input("Maximum Participants: ")
    tour_leader_id = input("Tour Leader ID: ")

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    query = """
        INSERT INTO Tours
        (
            TourName,
            Destination,
            StartDate,
            EndDate,
            Price,
            MaxParticipants,
            TourLeaderID
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s);
    """

    try:

        cursor.execute(
            query,
            (
                tour_name,
                destination,
                start_date,
                end_date,
                price,
                max_participants,
                tour_leader_id
            )
        )

        connection.commit()

        print("\nTour added successfully.")

    except Exception as error:

        connection.rollback()

        print("\nFailed to add tour.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()


def update_tour():

    print("\n========== Update Tour ==========")

    tour_id = input("Enter Tour ID: ")

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    try:

        check_query = """
            SELECT
                TourName,
                Destination,
                StartDate,
                EndDate,
                Price,
                MaxParticipants,
                TourLeaderID
            FROM Tours
            WHERE TourID = %s;
        """

        cursor.execute(check_query, (tour_id,))

        tour = cursor.fetchone()

        if tour is None:

            print("\nTour not found.")
            return

        print("\nCurrent Tour Information:")
        print(f"Tour Name: {tour[0]}")
        print(f"Destination: {tour[1]}")
        print(f"Start Date: {tour[2]}")
        print(f"End Date: {tour[3]}")
        print(f"Price: {tour[4]}")
        print(f"Maximum Participants: {tour[5]}")
        print(f"Tour Leader ID: {tour[6]}")

        print("\nEnter new information:")

        tour_name = input("Tour Name: ")
        destination = input("Destination: ")
        start_date = input("Start Date (YYYY-MM-DD): ")
        end_date = input("End Date (YYYY-MM-DD): ")
        price = input("Price Per Person: ")
        max_participants = input("Maximum Participants: ")
        tour_leader_id = input("Tour Leader ID: ")

        update_query = """
            UPDATE Tours
            SET
                TourName = %s,
                Destination = %s,
                StartDate = %s,
                EndDate = %s,
                Price = %s,
                MaxParticipants = %s,
                TourLeaderID = %s
            WHERE TourID = %s;
        """

        cursor.execute(
            update_query,
            (
                tour_name,
                destination,
                start_date,
                end_date,
                price,
                max_participants,
                tour_leader_id,
                tour_id
            )
        )

        connection.commit()

        print("\nTour updated successfully.")

    except Exception as error:

        connection.rollback()

        print("\nFailed to update tour.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()


def delete_tour():

    print("\n========== Delete Tour ==========")

    tour_id = input("Enter Tour ID: ")

    connection = get_connection()

    if connection is None:
        return

    cursor = connection.cursor()

    try:

        check_query = """
            SELECT
                TourName,
                Destination
            FROM Tours
            WHERE TourID = %s;
        """

        cursor.execute(check_query, (tour_id,))

        tour = cursor.fetchone()

        if tour is None:

            print("\nTour not found.")
            return

        print("\nTour Information:")
        print(f"Tour Name: {tour[0]}")
        print(f"Destination: {tour[1]}")

        choice = input(
            "\nAre you sure you want to delete this tour? (Y/N): "
        )

        if choice.upper() != "Y":

            print("\nDelete operation cancelled.")
            return

        delete_query = """
            DELETE FROM Tours
            WHERE TourID = %s;
        """

        cursor.execute(delete_query, (tour_id,))

        connection.commit()

        print("\nTour deleted successfully.")

    except Exception as error:

        connection.rollback()

        print("\nFailed to delete tour.")
        print("Error:", error)

    finally:

        cursor.close()
        connection.close()
