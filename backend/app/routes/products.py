
from fastapi import APIRouter, HTTPException, Depends

from ..models import User

from ..schemas.product import (
    ProductRecommendationRequest,
    ProductRecommendationResponse
)

from ..services.product_recommendation import (
    recommend_skincare_products
)

from ..services.progress_service import get_skin_progress

from .auth import get_current_user


router = APIRouter(
    prefix="/api/v1/products",
    tags=["Product Recommendations"]
)


@router.post(
    "/recommend",
    response_model=ProductRecommendationResponse
)
def get_product_recommendations(
    request: ProductRecommendationRequest,
    current_user: User = Depends(get_current_user)
):
    try:
        # Retrieve the user's saved skin assessment history.
        history = get_skin_progress(str(current_user.id))

        if not history:
            raise HTTPException(
                status_code=404,
                detail="No skin assessment found. Please complete a skin assessment first."
            )

        # Use the latest saved skin assessment.
        latest_assessment = history[-1]

        skin_type = latest_assessment["predicted_skin_type"]
        concerns = latest_assessment.get("concerns", [])

        # Generate all matching product recommendations.
        recommendations = recommend_skincare_products(
            skin_type=skin_type,
            concerns=concerns,
            excluded_ingredients=request.excluded_ingredients
        )

        return {
            "success": True,
            "skin_type": skin_type,
            "total_recommendations": len(recommendations),
            "recommendations": recommendations,
            "disclaimer": (
                "These recommendations are informational and based on "
                "your saved skin assessment and selected ingredient "
                "preferences. Individual results may vary. Always review "
                "the product ingredient list and patch test new skincare "
                "products. Consult a qualified dermatologist for persistent "
                "or serious skin concerns."
            )
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print(
            f"Product recommendation error: {error}"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to generate product recommendations."
        )
