def process_payment(amount):
    print("\n========== Payment ==========")
    print(f"Amount to pay: {amount}")

    print("\nPayment Method:")
    print("1. Card")
    print("2. Cash")

    choice = input("\nSelect payment method: ")

    if choice == "1":
        print("\nProcessing card payment...")
        print("Payment successful.")
        return "Card"

    elif choice == "2":
        print("\nProcessing cash payment...")
        print("Payment successful.")
        return "Cash"

    else:
        print("\nInvalid payment method.")
        return None
