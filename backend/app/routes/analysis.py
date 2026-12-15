
from io import BytesIO

from fastapi import APIRouter, File, HTTPException, UploadFile

from ..schemas.analysis import AnalysisResponse
from ..services.image_validation import validate_image
from ..services.prediction import predict_skin_type


router = APIRouter(
    prefix="/api/v1/analysis",
    tags=["Skin Assessment"]
)


@router.post(
    "/predict",
    response_model=AnalysisResponse
)
async def analyze_skin(
    file: UploadFile = File(...)
):
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Please select an image."
        )

    contents = await file.read(10 * 1024 * 1024 + 1)

    try:
        validate_image(contents)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    try:
        result = predict_skin_type(BytesIO(contents))

        return {
            "success": True,
            "predicted_skin_type": result["predicted_skin_type"],
            "probabilities": result["probabilities"],
            "supported_classes": result["supported_classes"],
            "disclaimer": result["disclaimer"],
            "filename": file.filename
        }

    except FileNotFoundError:
        raise HTTPException(
            status_code=500,
            detail="Skin assessment model could not be found."
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Skin assessment failed. Please try another image."
        )

    finally:
        await file.close()
