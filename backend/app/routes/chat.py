
import json
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse

from ..schemas.chat import ChatRequest
from ..services.skincare_assistant import stream_dermasense
from ..services.progress_service import get_skin_progress
from .auth import get_current_user


router = APIRouter(
    prefix="/api/v1/chat",
    tags=["Skincare Assistant"]
)


@router.post("/ask")
def chat_with_dermasense(
    request: ChatRequest,
    current_user=Depends(get_current_user)
):
    conversation_id = (
        request.conversation_id or str(uuid4())
    )

    user_id = str(current_user.id)

    try:
        assessment_history = get_skin_progress(user_id)

        latest_assessment = (
            assessment_history[-1]
            if assessment_history
            else None
        )

    except Exception as error:
        print("Lumi profile retrieval error:", str(error))
        latest_assessment = None

    def generate_events():
        yield (
            "data: "
            + json.dumps({
                "type": "start",
                "conversation_id": conversation_id
            })
            + "\n\n"
        )

        try:
            for event in stream_dermasense(
                question=request.question,
                conversation_id=conversation_id,
                user_id=user_id,
                skin_profile=latest_assessment
            ):
                yield (
                    "data: "
                    + json.dumps(event)
                    + "\n\n"
                )

        except ValueError as error:
            yield (
                "data: "
                + json.dumps({
                    "type": "error",
                    "message": str(error)
                })
                + "\n\n"
            )

        except Exception as error:
            print("Lumi streaming error:", str(error))

            yield (
                "data: "
                + json.dumps({
                    "type": "error",
                    "message": (
                        "Lumi is temporarily unavailable. "
                        "Please try again."
                    )
                })
                + "\n\n"
            )

    return StreamingResponse(
        generate_events(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
