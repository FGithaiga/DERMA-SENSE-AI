from typing import Literal

from pydantic import BaseModel, Field


class ProductIdentificationRequest(BaseModel):
    product_name: str | None = Field(default=None, min_length=2, max_length=200)
    barcode: str | None = Field(default=None, min_length=4, max_length=50)


class ProductIngredient(BaseModel):
    name: str
    source: str | None = None
    verification_status: Literal[
        "manufacturer_confirmed",
        "community_sourced",
        "user_provided",
        "unknown",
    ] = "unknown"


class ProductIdentificationMatch(BaseModel):
    product_name: str
    brand: str | None = None
    category: str = "other"
    barcode: str | None = None
    image_url: str | None = None
    product_url: str | None = None
    source_name: str | None = None
    source_url: str | None = None
    verification_status: Literal[
        "manufacturer_confirmed",
        "community_sourced",
        "unverified",
    ] = "unverified"
    ingredient_completeness: Literal[
        "complete",
        "incomplete",
        "unavailable",
        "unknown",
    ] = "unknown"
    ingredients: list[ProductIngredient] = Field(default_factory=list)
    requires_user_confirmation: bool = True


class ProductIdentificationResponse(BaseModel):
    success: bool
    query: str
    total_matches: int
    matches: list[ProductIdentificationMatch] = Field(default_factory=list)
    message: str
    disclaimer: str = (
        "Product information may be incomplete or outdated. "
        "Confirm the exact product and formulation before "
        "adding it to your skincare routine."
    )
