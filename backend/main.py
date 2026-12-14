from menus import (
    main_menu,
    tours_menu,
    reservation_menu,
    admin_menu,
    reports_menu
)


while True:

    main_menu()

    choice = input("\nSelect an option: ")

    if choice == "1":
        tours_menu()

    elif choice == "2":
        reservation_menu()

    elif choice == "3":
        admin_menu()

    elif choice == "4":
        reports_menu()

    elif choice == "0":
        print("\nExiting the program...")
        break

    else:
        print("Invalid option.")
