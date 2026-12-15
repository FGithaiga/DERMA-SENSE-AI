
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        max_length=4000
    )

    conversation_id: str | None = None


class ChatSource(BaseModel):
    id: str
    topic: str
    source: str
    url: str


class ChatResponse(BaseModel):
    success: bool
    answer: str
    conversation_id: str
    sources: list[ChatSource]
    retrieved_documents: int
