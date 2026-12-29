
from fastapi import APIRouter, Depends, HTTPException, status

from backend.app.models import User

from backend.app.schemas.routine import (
    PersonalProductCreate,
    PersonalProductUpdate,
    PersonalProductResponse,
    PersonalProductListResponse,
    RoutineCompletionRequest,
    WeeklyRoutineResponse
)

from backend.app.services.routine_service import (
    add_personal_product,
    get_user_products,
    update_personal_product,
    delete_personal_product,
    get_weekly_routine,
    save_routine_completion
)

from backend.app.data.product_catalogue import products_data

from .auth import get_current_user


router = APIRouter(
    prefix="/api/v1/routine",
    tags=["Personal Skincare Routine"]
)


@router.get("/catalogue")
def get_routine_product_catalogue(
    current_user: User = Depends(get_current_user)
):
    return {
        "success": True,
        "total_products": len(products_data),
        "products": products_data
    }


@router.get(
    "/products",
    response_model=PersonalProductListResponse
)
def list_personal_products(
    current_user: User = Depends(get_current_user)
):
    products = get_user_products(current_user.id)

    return {
        "success": True,
        "total_products": len(products),
        "products": products
    }


@router.post(
    "/products",
    response_model=PersonalProductResponse,
    status_code=status.HTTP_201_CREATED
)
def create_personal_product(
    request: PersonalProductCreate,
    current_user: User = Depends(get_current_user)
):
    try:

        if request.catalogue_product_id:

            catalogue_product = next(
                (
                    product
                    for product in products_data
                    if product["product_id"]
                    == request.catalogue_product_id
                ),
                None
            )

            if catalogue_product is None:
                raise HTTPException(
                    status_code=400,
                    detail="Catalogue product was not found."
                )

        product = add_personal_product(
            current_user.id,
            request
        )

        return product

    except HTTPException:
        raise

    except Exception as error:

        print(
            "Personal product creation error:",
            str(error)
        )

        raise HTTPException(
            status_code=500,
            detail="Product could not be added."
        )


@router.patch(
    "/products/{product_id}",
    response_model=PersonalProductResponse
)
def edit_personal_product(
    product_id: int,
    request: PersonalProductUpdate,
    current_user: User = Depends(get_current_user)
):
    try:

        update_data = request.model_dump(
            exclude_unset=True
        )

        if (
            "catalogue_product_id" in update_data
            and update_data["catalogue_product_id"]
        ):

            catalogue_product = next(
                (
                    product
                    for product in products_data
                    if product["product_id"]
                    == update_data["catalogue_product_id"]
                ),
                None
            )

            if catalogue_product is None:
                raise HTTPException(
                    status_code=400,
                    detail="Catalogue product was not found."
                )

        product = update_personal_product(
            user_id=current_user.id,
            product_id=product_id,
            update_data=update_data
        )

        if product is None:
            raise HTTPException(
                status_code=404,
                detail="Product not found in your collection."
            )

        return product

    except HTTPException:
        raise

    except Exception as error:

        print(
            "Personal product update error:",
            str(error)
        )

        raise HTTPException(
            status_code=500,
            detail="Product could not be updated."
        )


@router.delete("/products/{product_id}")
def remove_personal_product(
    product_id: int,
    current_user: User = Depends(get_current_user)
):
    deleted = delete_personal_product(
        current_user.id,
        product_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Product not found in your collection."
        )

    return {
        "success": True,
        "message": "Product removed from your collection."
    }


@router.get(
    "/weekly",
    response_model=WeeklyRoutineResponse
)
def weekly_routine(
    current_user: User = Depends(get_current_user)
):
    try:

        return get_weekly_routine(
            current_user.id
        )

    except Exception as error:

        print(
            "Weekly routine error:",
            str(error)
        )

        raise HTTPException(
            status_code=500,
            detail="Weekly routine could not be generated."
        )


@router.post("/completion")
def update_routine_completion(
    request: RoutineCompletionRequest,
    current_user: User = Depends(get_current_user)
):
    try:

        save_routine_completion(
            user_id=current_user.id,
            product_id=request.product_id,
            day_of_week=request.day_of_week,
            period=request.period,
            completed=request.completed
        )

        return {
            "success": True,
            "message": "Routine completion updated.",
            "product_id": request.product_id,
            "day_of_week": request.day_of_week,
            "period": request.period,
            "completed": request.completed
        }

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        print(
            "Routine completion error:",
            str(error)
        )

        raise HTTPException(
            status_code=500,
            detail="Routine completion could not be saved."
        )
