
from pydantic import BaseModel, Field


class AnalysisResponse(BaseModel):
    success: bool

    predicted_skin_type: str

    probabilities: dict[str, float]

    supported_classes: list[str]

    disclaimer: str

    filename: str
