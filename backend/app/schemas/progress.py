
from typing import Literal

from pydantic import BaseModel, Field, model_validator


SkinType = Literal["combination", "dry", "normal", "oily"]
AssessmentMethod = Literal["ai", "manual"]

FacialRegion = Literal[
    "forehead",
    "nose",
    "chin",
    "left_cheek",
    "right_cheek",
    "eye_area",
    "jawline",
    "full_face",
]


class SaveAssessmentRequest(BaseModel):
    predicted_skin_type: SkinType
    assessment_method: AssessmentMethod = "ai"
    probabilities: dict[str, float] = Field(default_factory=dict)
    concerns: list[str] = Field(default_factory=list)
    affected_regions: list[FacialRegion] = Field(default_factory=list)
    notes: str = Field(default="", max_length=2000)

    @model_validator(mode="after")
    def validate_assessment_data(self):
        if self.assessment_method == "ai" and not self.probabilities:
            raise ValueError(
                "AI assessments must include prediction probabilities."
            )

        if self.assessment_method == "manual" and self.probabilities:
            raise ValueError(
                "Manual assessments must not include AI probabilities."
            )

        return self


class AssessmentRecord(BaseModel):
    assessment_id: int
    user_id: str
    assessment_date: str
    predicted_skin_type: str
    assessment_method: AssessmentMethod = "ai"
    probabilities: dict[str, float] = Field(default_factory=dict)
    concerns: list[str]
    affected_regions: list[str] = Field(default_factory=list)
    notes: str
    image_url: str | None = None


class SavedAssessmentResponse(BaseModel):
    success: bool
    assessment: AssessmentRecord


class AssessmentHistoryResponse(BaseModel):
    success: bool
    user_id: str
    total_assessments: int
    history: list[AssessmentRecord]


class ProgressSummaryResponse(BaseModel):
    success: bool
    user_id: str
    total_assessments: int
    first_assessment: str
    latest_assessment: str
    initial_prediction: str
    latest_prediction: str
    prediction_changed: bool
    latest_concerns: list[str]
    disclaimer: str
