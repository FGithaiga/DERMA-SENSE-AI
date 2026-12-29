from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.app.models import User
from backend.app.services.security import hash_password, verify_password
from backend.app.services.auth_service import create_access_token


def is_username_available(db: Session, username: str) -> bool:
    """
    Check whether a username is available.
    Username comparisons are case-insensitive.
    """
    username = username.strip().lower()

    if not username:
        return False

    existing_user = (
        db.query(User.id)
        .filter(func.lower(User.username) == username)
        .first()
    )

    return existing_user is None


def register_user(
    db: Session,
    full_name: str,
    username: str,
    email: str,
    password: str
):
    """
    Register a new user while checking email and username uniqueness.
    """

    full_name = full_name.strip()
    username = username.strip().lower()
    email = email.strip().lower()

    # Check whether the email already exists.
    existing_email = (
        db.query(User.id)
        .filter(func.lower(User.email) == email)
        .first()
    )

    if existing_email:
        return None, "email"

    # Check whether the username already exists.
    existing_username = (
        db.query(User.id)
        .filter(func.lower(User.username) == username)
        .first()
    )

    if existing_username:
        return None, "username"

    # Hash the password before saving it.
    hashed_password = hash_password(password)

    new_user = User(
        full_name=full_name,
        username=username,
        email=email,
        hashed_password=hashed_password
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()

        # Recheck in case another registration happened simultaneously.
        existing_email = (
            db.query(User.id)
            .filter(func.lower(User.email) == email)
            .first()
        )

        if existing_email:
            return None, "email"

        existing_username = (
            db.query(User.id)
            .filter(func.lower(User.username) == username)
            .first()
        )

        if existing_username:
            return None, "username"

        raise

    return new_user, None


def authenticate_user(db: Session, email: str, password: str):
    """
    Authenticate a user using email and password.
    """

    email = email.strip().lower()

    user = (
        db.query(User)
        .filter(func.lower(User.email) == email)
        .first()
    )

    if not user:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    if not user.is_active:
        return None

    return user


def create_user_access_token(user: User):
    """
    Generate an access token for an authenticated user.
    """

    return create_access_token({"sub": str(user.id)})