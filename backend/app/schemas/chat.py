
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException

from ..models import User
from ..schemas.chat import ChatRequest, ChatResponse
from ..services.skincare_assistant import ask_dermasense
from ..services.progress_service import get_skin_progress
from .auth import get_current_user


router = APIRouter(
    prefix="/api/v1/chat",
    tags=["Skincare Assistant"]
)


@router.post(
    "/ask",
    response_model=ChatResponse
)
def chat_with_dermasense(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
):
    conversation_id = (
        request.conversation_id or str(uuid4())
    )

    try:
        # Retrieve only assessments belonging to this user.
        assessment_history = get_skin_progress(
            str(current_user.id)
        )

        # The history is ordered from oldest to newest.
        # Use the latest assessment for personalization.
        latest_assessment = (
            assessment_history[-1]
            if assessment_history
            else None
        )

        result = ask_dermasense(
            question=request.question,
            conversation_id=conversation_id,
            user_id=str(current_user.id),
            skin_profile=latest_assessment,
        )

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("Lumi chat error:", str(error))

        raise HTTPException(
            status_code=502,
            detail=(
                "The skincare assistant is temporarily unavailable. "
                "Please try again."
            )
        )
