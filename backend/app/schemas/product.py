
from pydantic import BaseModel, Field
from typing import Literal


SkinType = Literal[
    "normal",
    "dry",
    "oily",
    "combination",
    "combination_normal_oily",
    "combination_dry_normal"
]


class ProductRecommendationRequest(BaseModel):
    skin_type: SkinType
    concerns: list[str] = Field(default_factory=list)
    excluded_ingredients: list[str] = Field(default_factory=list)
    top_n: int = Field(default=5, ge=1, le=20)


class RecommendedProduct(BaseModel):
    product_id: str
    product: str
    category: str
    brand: str
    score: int
    reasons: list[str]
    ingredients: list[str]
    description: str
    price_kes: float | None = None
    retailer: str
    product_url: str | None = None
    demo_item: bool


class ProductRecommendationResponse(BaseModel):
    success: bool
    skin_type: str
    total_recommendations: int
    recommendations: list[RecommendedProduct]
    disclaimer: str