from fastapi import APIRouter, Depends, HTTPException, status

from backend.app.models import User
from backend.app.schemas.product_identification import (
    ProductIdentificationRequest,
    ProductIdentificationResponse,
)
from backend.app.services.product_identification_service import identify_product
from .auth import get_current_user


router = APIRouter(
    prefix="/api/v1/product-identification",
    tags=["Product Identification"],
)


@router.post(
    "/identify",
    response_model=ProductIdentificationResponse,
)
def identify_skincare_product(
    request: ProductIdentificationRequest,
    current_user: User = Depends(get_current_user),
):
    """
    Search for a skincare product by name or barcode.

    Results are suggestions only. The user must confirm the exact
    product and formulation before adding it to their routine.
    """
    try:
        return identify_product(
            product_name=request.product_name,
            barcode=request.barcode,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        ) from error
    except Exception as error:
        print("Product identification route error:", str(error))
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The product information service is temporarily unavailable. Please try again later.",
        ) from error
