from datetime import date
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints
from typing import Annotated

Password = Annotated[str, StringConstraints(min_length=8, max_length=128)]


class RegisterRequest(BaseModel):
    first_name: str = Field(min_length=1, max_length=50)
    last_name: str = Field(min_length=1, max_length=50)
    email: EmailStr
    passport_number: str = Field(min_length=1, max_length=20)
    phone_number: str | None = Field(default=None, max_length=20)
    password: Password


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserResponse(BaseModel):
    traveler_id: int
    first_name: str
    last_name: str
    email: EmailStr
    phone_number: str | None = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class TourResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    tour_id: int
    tour_name: str
    destination: str
    start_date: date
    end_date: date
    price: Decimal
    remaining_capacity: int
    duration_days: int


class ReservationCreate(BaseModel):
    tour_id: int = Field(gt=0)
    number_of_people: int = Field(gt=0, le=100)
    payment_method: str = Field(min_length=1, max_length=50)


class ReservationResponse(BaseModel):
    reservation_id: int
    tour_id: int
    tour_name: str
    destination: str
    number_of_people: int
    total_price: Decimal
    reservation_date: date
    status: str
    payment_method: str | None = None
    payment_status: str | None = None


class MessageResponse(BaseModel):
    message: str
