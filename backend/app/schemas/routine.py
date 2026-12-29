
from typing import Literal

from pydantic import BaseModel, Field


ProductCategory = Literal[
    "cleanser",
    "toner",
    "serum",
    "treatment",
    "moisturizer",
    "sunscreen",
    "eye_cream",
    "other"
]

UsageFrequency = Literal[
    "daily",
    "two_to_three_times_weekly",
    "weekly",
    "as_directed",
    "unspecified"
]

UsageTime = Literal[
    "morning",
    "evening",
    "both",
    "unspecified"
]

DayOfWeek = Literal[
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
]


class PersonalProductCreate(BaseModel):
    product_name: str = Field(..., min_length=2, max_length=200)
    brand: str | None = Field(default=None, max_length=120)
    category: ProductCategory
    ingredients: list[str] = Field(default_factory=list)

    usage_frequency: UsageFrequency = "unspecified"
    usage_time: UsageTime = "unspecified"

    # None uses the legacy frequency-based defaults.
    # An empty list means the product is not scheduled.
    scheduled_days: list[DayOfWeek] | None = None

    instructions: str = Field(default="", max_length=1000)
    catalogue_product_id: str | None = Field(default=None, max_length=30)


class PersonalProductUpdate(BaseModel):
    """
    All fields are optional so the user can update
    only the information they want to change.
    """

    product_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=200
    )

    brand: str | None = Field(
        default=None,
        max_length=120
    )

    category: ProductCategory | None = None

    ingredients: list[str] | None = None

    usage_frequency: UsageFrequency | None = None

    usage_time: UsageTime | None = None

    # Use [] to remove all scheduled weekdays.
    scheduled_days: list[DayOfWeek] | None = None

    instructions: str | None = Field(
        default=None,
        max_length=1000
    )

    catalogue_product_id: str | None = Field(
        default=None,
        max_length=30
    )


class PersonalProductResponse(BaseModel):
    id: int
    product_name: str
    brand: str | None
    category: str
    ingredients: list[str]
    usage_frequency: str
    usage_time: str
    scheduled_days: list[str]
    instructions: str
    catalogue_product_id: str | None
    created_at: str


class PersonalProductListResponse(BaseModel):
    success: bool
    total_products: int
    products: list[PersonalProductResponse]


class RoutineCompletionRequest(BaseModel):
    product_id: int
    day_of_week: DayOfWeek
    period: Literal["morning", "evening"]
    completed: bool


class RoutineItem(BaseModel):
    product_id: int
    product_name: str
    brand: str | None
    category: str
    instructions: str
    completed: bool


class RoutinePeriod(BaseModel):
    period: Literal["morning", "evening"]
    items: list[RoutineItem]


class RoutineDay(BaseModel):
    day_of_week: DayOfWeek
    morning: RoutinePeriod
    evening: RoutinePeriod


class WeeklyRoutineResponse(BaseModel):
    success: bool
    days: list[RoutineDay]
    unscheduled_products: list[PersonalProductResponse]
    disclaimer: str
