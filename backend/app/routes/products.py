
from fastapi import APIRouter, HTTPException

from ..schemas.product import (
    ProductRecommendationRequest,
    ProductRecommendationResponse
)

from ..services.product_recommendation import (
    recommend_skincare_products
)


router = APIRouter(
    prefix="/api/v1/products",
    tags=["Product Recommendations"]
)


@router.post(
    "/recommend",
    response_model=ProductRecommendationResponse
)
def get_product_recommendations(
    request: ProductRecommendationRequest
):
    try:
        recommendations = recommend_skincare_products(
            skin_type=request.skin_type,
            concerns=request.concerns,
            excluded_ingredients=request.excluded_ingredients,
            top_n=request.top_n
        )

        return {
            "success": True,
            "skin_type": request.skin_type,
            "total_recommendations": len(recommendations),
            "recommendations": recommendations,
            "disclaimer": (
                "Product suggestions are based on catalogue attributes "
                "and listed ingredients. This does not confirm retailer "
                "stock, product authenticity, or local pricing. "
                "Check the manufacturer's product information before purchasing."
            )
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Product recommendations could not be generated."
        )
