
from sqlalchemy.orm import Session

from backend.app.models import User
from backend.app.services.security import hash_password, verify_password
from backend.app.services.auth_service import create_access_token


def register_user(
    db: Session,
    full_name: str,
    username: str,
    email: str,
    password: str
):
    """
    Register a new DERMA-SENSE AI user.
    """

    full_name = full_name.strip()
    username = username.strip().lower()
    email = email.strip().lower()

    # Check for an existing email.
    existing_email = db.query(User).filter(
        User.email == email
    ).first()

    if existing_email:
        return None, "email"

    # Check for an existing username, ignoring case.
    existing_username = db.query(User).filter(
        User.username.ilike(username)
    ).first()

    if existing_username:
        return None, "username"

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
    except Exception:
        db.rollback()
        raise

    return new_user, None


def authenticate_user(
    db: Session,
    username: str,
    password: str
):
    """
    Authenticate a user using their username and password.
    """

    username = username.strip().lower()

    user = db.query(User).filter(
        User.username.ilike(username)
    ).first()

    if not user:
        return None

    if not verify_password(
        password,
        user.hashed_password
    ):
        return None

    if not user.is_active:
        return None

    return user


def create_user_access_token(user: User):
    """
    Generate an access token for an authenticated user.
    """

    return create_access_token({
        "sub": str(user.id)
    })
