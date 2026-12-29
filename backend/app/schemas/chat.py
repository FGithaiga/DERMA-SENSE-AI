from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        description="The user's message to Lumi."
    )

    conversation_id: str | None = Field(
        default=None,
        description="Optional ID for continuing a conversation."
    )