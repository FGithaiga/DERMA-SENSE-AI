
from fastapi import APIRouter, HTTPException, Depends

from ..models import User

from ..schemas.progress import (
    SaveAssessmentRequest,
    SavedAssessmentResponse,
    AssessmentHistoryResponse,
    ProgressSummaryResponse
)

from ..services.progress_service import (
    save_skin_assessment,
    get_skin_progress,
    generate_skin_progress_summary
)

from .auth import get_current_user


router = APIRouter(
    prefix="/api/v1/progress",
    tags=["Skin Progress"]
)


@router.post(
    "/save",
    response_model=SavedAssessmentResponse
)
def save_assessment(
    request: SaveAssessmentRequest,
    current_user: User = Depends(get_current_user)
):

    try:
        assessment = save_skin_assessment(
            user_id=str(current_user.id),
            predicted_skin_type=request.predicted_skin_type,
            probabilities=request.probabilities,
            concerns=request.concerns,
            notes=request.notes,
            assessment_method=request.assessment_method,
            affected_regions=request.affected_regions
        )

        return {
            "success": True,
            "assessment": assessment
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("Assessment save error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Assessment could not be saved."
        )


@router.get(
    "/history",
    response_model=AssessmentHistoryResponse
)
def assessment_history(
    current_user: User = Depends(get_current_user)
):

    user_id = str(current_user.id)

    try:
        history = get_skin_progress(user_id)

        return {
            "success": True,
            "user_id": user_id,
            "total_assessments": len(history),
            "history": history
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("Assessment history error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Assessment history could not be retrieved."
        )


@router.get(
    "/summary",
    response_model=ProgressSummaryResponse
)
def progress_summary(
    current_user: User = Depends(get_current_user)
):

    user_id = str(current_user.id)

    try:
        summary = generate_skin_progress_summary(user_id)

        if summary is None:
            raise HTTPException(
                status_code=404,
                detail="No assessment history found for this user."
            )

        return {
            "success": True,
            **summary
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("Progress summary error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Progress summary could not be generated."
        )
