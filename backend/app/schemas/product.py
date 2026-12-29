
from pydantic import BaseModel, Field


class ProductRecommendationRequest(BaseModel):
    excluded_ingredients: list[str] = Field(default_factory=list)


class RecommendedProduct(BaseModel):
    product_id: str
    product: str
    category: str
    brand: str
    image_url: str | None = None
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
