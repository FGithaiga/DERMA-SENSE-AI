
from uuid import uuid4

from fastapi import APIRouter, HTTPException

from ..schemas.chat import ChatRequest, ChatResponse
from ..services.skincare_assistant import ask_dermasense


router = APIRouter(
    prefix="/api/v1/chat",
    tags=["Skincare Assistant"]
)


@router.post(
    "/ask",
    response_model=ChatResponse
)
def chat_with_dermasense(request: ChatRequest):

    conversation_id = (
        request.conversation_id or str(uuid4())
    )

    try:
        result = ask_dermasense(
            question=request.question,
            conversation_id=conversation_id
        )

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=502,
            detail=(
                "The skincare assistant is temporarily unavailable. "
                "Please try again."
            )
        )
