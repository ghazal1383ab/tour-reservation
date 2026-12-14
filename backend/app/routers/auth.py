from fastapi import APIRouter, Depends, HTTPException, status
from psycopg2.extras import RealDictCursor
from app.database import get_db
from app.schemas import RegisterRequest, LoginRequest, TokenResponse, UserResponse
from app.security import hash_password, verify_password, create_access_token
from app.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


def make_token_response(user):
    public_user = UserResponse(
        traveler_id=user["travelerid"],
        first_name=user["firstname"],
        last_name=user["lastname"],
        email=user["email"],
        phone_number=user["phonenumber"],
    )
    return TokenResponse(access_token=create_access_token(user["travelerid"]), user=public_user)


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(data: RegisterRequest, connection=Depends(get_db)):
    """Create an account, or activate a legacy traveler after matching their passport number."""
    try:
        with connection.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                """SELECT travelerid, firstname, lastname, email, phonenumber,
                          passportnumber, password_hash
                   FROM travelers WHERE LOWER(email) = LOWER(%s) FOR UPDATE""",
                (str(data.email),),
            )
            existing = cursor.fetchone()

            if existing:
                if existing["password_hash"]:
                    raise HTTPException(status_code=409, detail="An account with this email already exists")
                if existing["passportnumber"] != data.passport_number:
                    raise HTTPException(status_code=400, detail="Passport number does not match the existing traveler record")
                cursor.execute(
                    """UPDATE travelers
                       SET password_hash = %s,
                           phonenumber = COALESCE(%s, phonenumber)
                       WHERE travelerid = %s
                       RETURNING travelerid, firstname, lastname, email, phonenumber""",
                    (hash_password(data.password), data.phone_number, existing["travelerid"]),
                )
                user = cursor.fetchone()
            else:
                cursor.execute(
                    """INSERT INTO travelers
                       (firstname, lastname, email, phonenumber, passportnumber, password_hash)
                       VALUES (%s, %s, %s, %s, %s, %s)
                       RETURNING travelerid, firstname, lastname, email, phonenumber""",
                    (data.first_name, data.last_name, str(data.email), data.phone_number,
                     data.passport_number, hash_password(data.password)),
                )
                user = cursor.fetchone()
        connection.commit()
        return make_token_response(user)
    except HTTPException:
        connection.rollback()
        raise
    except Exception as error:
        connection.rollback()
        if getattr(error, "pgcode", None) == "23505":
            raise HTTPException(status_code=409, detail="Email or passport number is already registered")
        raise HTTPException(status_code=500, detail="Could not create account")


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, connection=Depends(get_db)):
    with connection.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            """SELECT travelerid, firstname, lastname, email, phonenumber, password_hash
               FROM travelers WHERE LOWER(email) = LOWER(%s)""",
            (str(data.email),),
        )
        user = cursor.fetchone()
    if not user or not user["password_hash"] or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return make_token_response(user)


@router.get("/me", response_model=UserResponse)
def get_me(current_user=Depends(get_current_user)):
    return UserResponse(
        traveler_id=current_user["travelerid"], first_name=current_user["firstname"],
        last_name=current_user["lastname"], email=current_user["email"],
        phone_number=current_user["phonenumber"],
    )
