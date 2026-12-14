from tours import (
    show_all_tours,
    search_by_destination,
    search_by_price,
    search_by_date,
    ask_for_booking,
    view_tour_details)
from reservations import (
    show_my_reservations,
    cancel_reservation)
from reports import (
    total_revenue,
    best_selling_tour,
    remaining_capacity,
    reservations_per_tour
)
from admin import add_tour, update_tour, delete_tour


def main_menu():

    print("\n" + "=" * 40)
    print("      Tour Reservation System")
    print("=" * 40)
    print("1. Tours")
    print("2. Reservations")
    print("3. Admin Panel")
    print("4. Reports")
    print("0. Exit")


def search_menu():

    while True:

        print("\n========== Search Tours ==========")
        print("1. Search by Destination")
        print("2. Search by Maximum Price")
        print("3. Search by Start Date")
        print("0. Back")

        choice = input("\nSelect an option: ")

        if choice == "1":
            search_by_destination()

        elif choice == "2":
            search_by_price()

        elif choice == "3":
            search_by_date()

        elif choice == "0":
            break

        else:
            print("Invalid option.")


def tours_menu():

    while True:

        print("\n========== Tour Menu ==========")
        print("1. Show All Tours")
        print("2. Search Tours")
        print("3. View Tour Details")
        print("0. Back")

        choice = input("\nSelect an option: ")

        if choice == "1":
            show_all_tours()

        elif choice == "2":
            search_menu()

        elif choice == "3":
            view_tour_details()

        elif choice == "0":
            break

        else:
            print("Invalid option.")


def reservation_menu():

    while True:

        print("\n======= Reservation Menu =======")
        print("1. Book a Tour")
        print("2. My Reservations")
        print("3. Cancel Reservation")
        print("0. Back")

        choice = input("\nSelect an option: ")

        if choice == "2":

            show_my_reservations()

        elif choice == "1":

            ask_for_booking()
        elif choice == "3":

            cancel_reservation()
        elif choice == "0":

            break

        else:

            print("This feature has not been implemented yet.")


def admin_menu():

    while True:

        print("\n========== Admin Panel ==========")
        print("1. Add Tour")
        print("2. Update Tour")
        print("3. Delete Tour")
        print("0. Back")

        choice = input("\nSelect an option: ")

        if choice == "0":
            break
        elif choice == "1":
            add_tour()
        elif choice == "2":
            update_tour()
        elif choice == "3":
            delete_tour()
        else:
            print("This feature has not been implemented yet.")


def reports_menu():

    while True:

        print("\n========== Reports ==========")
        print("1. Total Revenue")
        print("2. Best Selling Tour")
        print("3. Remaining Capacity")
        print("4. Reservations Per Tour")
        print("0. Back")

        choice = input("\nSelect an option: ")

        if choice == "0":
            break
        elif choice == "1":
            total_revenue()
        elif choice == "2":
            best_selling_tour()
        elif choice == "3":
            remaining_capacity()
        elif choice == "4":
            reservations_per_tour()
        else:
            print("This feature has not been implemented yet.")
