
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import text
import jwt

from backend.app.database import get_db
from backend.app.models import User

from backend.app.schemas.auth import (
    UserRegisterRequest,
    UserLoginRequest,
    UsernameAvailabilityResponse,
    TokenResponse,
    UserResponse
)

from backend.app.services.user_auth_service import (
    register_user,
    authenticate_user,
    is_username_available
)

from backend.app.services.auth_service import (
    create_access_token,
    decode_access_token
)

from backend.app.services.security import verify_password

from backend.app.services.progress_service import (
    delete_user_assessment_images,
)


router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"]
)

security = HTTPBearer()


class DeleteAccountRequest(BaseModel):
    password: str = Field(
        ...,
        min_length=1,
        description="Current account password"
    )


# --------------------------------------------------
# USER REGISTRATION
# --------------------------------------------------

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    request: UserRegisterRequest,
    db: Session = Depends(get_db)
):
    try:
        user = register_user(db, request)
        return user

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error)
        )


# --------------------------------------------------
# USERNAME AVAILABILITY
# --------------------------------------------------

@router.get(
    "/username-availability",
    response_model=UsernameAvailabilityResponse
)
def check_username_availability(
    username: str,
    db: Session = Depends(get_db)
):
    available = is_username_available(db, username)

    return UsernameAvailabilityResponse(
        username=username,
        available=available,
        message=(
            "Username is available!"
            if available
            else "Username is already taken. Try another."
        )
    )


# --------------------------------------------------
# USER LOGIN
# --------------------------------------------------

@router.post(
    "/login",
    response_model=TokenResponse
)
def login(
    request: UserLoginRequest,
    db: Session = Depends(get_db)
):
    user = authenticate_user(
        db,
        request.username,
        request.password
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password."
        )

    access_token = create_access_token(
        data={"sub": str(user.id)}
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer"
    )


# --------------------------------------------------
# GET CURRENT AUTHENTICATED USER
# --------------------------------------------------

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials."
            )

        user_id = int(user_id)

    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token."
        )

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found or inactive."
        )

    return user


# --------------------------------------------------
# GET CURRENT USER PROFILE
# --------------------------------------------------

@router.get(
    "/me",
    response_model=UserResponse
)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user


# --------------------------------------------------
# PERMANENT ACCOUNT DELETION
# --------------------------------------------------

@router.delete(
    "/me",
    status_code=status.HTTP_200_OK
)
def delete_my_account(
    request: DeleteAccountRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Permanently delete the authenticated user's account,
    associated personal data and private assessment photos.
    """

    # Confirm the current account password.
    if not verify_password(
        request.password,
        current_user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Incorrect password. "
                "Your account has not been deleted."
            )
        )

    user_id = current_user.id

    try:
        # Check whether the optional table exists.
        routine_table = db.execute(
            text("""
                SELECT name
                FROM sqlite_master
                WHERE type = 'table'
                AND name = 'routine_completions'
            """)
        ).first()

        if routine_table:
            db.execute(
                text("""
                    DELETE FROM routine_completions
                    WHERE user_id = :user_id
                """),
                {"user_id": user_id}
            )

        # Delete routine weekday completions.
        db.execute(
            text("""
                DELETE FROM routine_weekday_completions
                WHERE user_id = :user_id
            """),
            {"user_id": user_id}
        )

        # Delete personal skincare products.
        db.execute(
            text("""
                DELETE FROM personal_products
                WHERE user_id = :user_id
            """),
            {"user_id": user_id}
        )

        # Delete saved skin assessments.
        db.execute(
            text("""
                DELETE FROM skin_assessments
                WHERE user_id = :user_id
            """),
            {"user_id": str(user_id)}
        )

        # Delete the user account.
        db.delete(current_user)

        # Commit all database deletions together.
        db.commit()

    except Exception as error:
        db.rollback()

        print("Account deletion error:", str(error))

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                "Account deletion failed. "
                "Your account has not been deleted."
            )
        )

    # Remove private assessment photos after successful commit.
    # A filesystem cleanup problem must not reverse a committed
    # database deletion.
    try:
        delete_user_assessment_images(str(user_id))

    except Exception as image_error:
        print(
            "Assessment image cleanup warning:",
            str(image_error)
        )

    return {
        "success": True,
        "message": (
            "Your account and associated personal data "
            "have been permanently deleted."
        )
    }
