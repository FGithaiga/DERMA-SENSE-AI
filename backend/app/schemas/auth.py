
from pydantic import BaseModel, Field


class UserRegisterRequest(BaseModel):

    full_name: str = Field(
        ...,
        min_length=2,
        max_length=150
    )

    username: str = Field(
        ...,
        min_length=3,
        max_length=30,
        pattern=r"^[a-zA-Z0-9_]+$"
    )

    email: str = Field(
        ...,
        min_length=5,
        max_length=255
    )

    password: str = Field(
        ...,
        min_length=8,
        max_length=128
    )


class UserLoginRequest(BaseModel):

    username: str = Field(
        ...,
        min_length=3,
        max_length=30
    )

    password: str = Field(
        ...,
        min_length=8,
        max_length=128
    )


class TokenResponse(BaseModel):

    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):

    id: int
    full_name: str
    username: str | None = None
    email: str
    is_active: bool

    class Config:
        from_attributes = True
