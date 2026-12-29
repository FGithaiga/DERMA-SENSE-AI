
import json
import mimetypes

from fastapi import (
    APIRouter,
    HTTPException,
    Depends,
    File,
    Form,
    UploadFile,
)
from fastapi.responses import FileResponse

from ..models import User
from ..schemas.progress import (
    SaveAssessmentRequest,
    SavedAssessmentResponse,
    AssessmentHistoryResponse,
    ProgressSummaryResponse,
)
from ..services.progress_service import (
    save_skin_assessment,
    get_skin_progress,
    generate_skin_progress_summary,
    save_assessment_image,
    delete_assessment_image,
    get_assessment_image_path,
)
from .auth import get_current_user


router = APIRouter(
    prefix="/api/v1/progress",
    tags=["Skin Progress"],
)


@router.post("/save", response_model=SavedAssessmentResponse)
def save_assessment(
    request: SaveAssessmentRequest,
    current_user: User = Depends(get_current_user),
):
    try:
        assessment = save_skin_assessment(
            user_id=str(current_user.id),
            predicted_skin_type=request.predicted_skin_type,
            probabilities=request.probabilities,
            concerns=request.concerns,
            notes=request.notes,
            assessment_method=request.assessment_method,
            affected_regions=request.affected_regions,
        )

        return {"success": True, "assessment": assessment}

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        print("Assessment save error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Assessment could not be saved.",
        )


@router.post(
    "/save-with-image",
    response_model=SavedAssessmentResponse,
)
async def save_assessment_with_image(
    payload: str = Form(...),
    image: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    if not image.filename:
        raise HTTPException(
            status_code=400,
            detail="An assessment image is required.",
        )

    contents = await image.read(10 * 1024 * 1024 + 1)
    await image.close()

    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image size must not exceed 10 MB.",
        )

    image_path = None

    try:
        request = SaveAssessmentRequest.model_validate(
            json.loads(payload)
        )

        image_path = save_assessment_image(
            str(current_user.id),
            contents,
        )

        assessment = save_skin_assessment(
            user_id=str(current_user.id),
            predicted_skin_type=request.predicted_skin_type,
            probabilities=request.probabilities,
            concerns=request.concerns,
            notes=request.notes,
            assessment_method=request.assessment_method,
            affected_regions=request.affected_regions,
            image_path=image_path,
        )

        return {"success": True, "assessment": assessment}

    except (ValueError, TypeError, json.JSONDecodeError) as error:
        if image_path:
            delete_assessment_image(image_path)

        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        if image_path:
            delete_assessment_image(image_path)

        print("Assessment with image save error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Assessment and image could not be saved.",
        )


@router.get("/history", response_model=AssessmentHistoryResponse)
def assessment_history(
    current_user: User = Depends(get_current_user),
):
    user_id = str(current_user.id)

    try:
        history = get_skin_progress(user_id)

        return {
            "success": True,
            "user_id": user_id,
            "total_assessments": len(history),
            "history": history,
        }

    except Exception as error:
        print("Assessment history error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Assessment history could not be retrieved.",
        )


@router.get("/history/{assessment_id}/image")
def assessment_image(
    assessment_id: int,
    current_user: User = Depends(get_current_user),
):
    try:
        path = get_assessment_image_path(
            str(current_user.id),
            assessment_id,
        )

        if not path:
            raise HTTPException(
                status_code=404,
                detail="Assessment image not found.",
            )

        media_type = (
            mimetypes.guess_type(path.name)[0]
            or "application/octet-stream"
        )

        return FileResponse(
            path=str(path),
            media_type=media_type,
            headers={
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
            },
        )

    except HTTPException:
        raise

    except Exception as error:
        print("Assessment image retrieval error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Assessment image could not be retrieved.",
        )


@router.get("/summary", response_model=ProgressSummaryResponse)
def progress_summary(
    current_user: User = Depends(get_current_user),
):
    user_id = str(current_user.id)

    try:
        summary = generate_skin_progress_summary(user_id)

        if summary is None:
            raise HTTPException(
                status_code=404,
                detail="No assessment history found for this user.",
            )

        return {"success": True, **summary}

    except HTTPException:
        raise

    except Exception as error:
        print("Progress summary error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Progress summary could not be generated.",
        )
