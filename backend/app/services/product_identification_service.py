
import json
import re

from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from backend.app.schemas.product_identification import (
    ProductIdentificationMatch,
    ProductIdentificationResponse,
    ProductIngredient
)


BASE_URL = "https://world.openbeautyfacts.org"

USER_AGENT = (
    "DERMA-SENSE-AI/1.0 "
    "(https://github.com/FGithaiga)"
)

SEARCH_FIELDS = ",".join([
    "code",
    "product_name",
    "product_name_en",
    "brands",
    "categories",
    "categories_tags",
    "ingredients_text",
    "ingredients",
    "quantity",
    "image_front_url",
    "url"
])

MAX_RESULTS = 10
REQUEST_TIMEOUT = 15


class ProductDatabaseError(Exception):
    """Raised when the external product database is unavailable."""


def _fetch_json(url):
    """
    Request JSON from Open Beauty Facts.

    A descriptive User-Agent identifies DERMA-SENSE AI.
    """

    request = Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/json"
        }
    )

    try:
        with urlopen(
            request,
            timeout=REQUEST_TIMEOUT
        ) as response:

            return json.loads(
                response.read().decode("utf-8")
            )

    except (
        HTTPError,
        URLError,
        TimeoutError,
        json.JSONDecodeError
    ) as error:

        raise ProductDatabaseError(
            "Open Beauty Facts could not be reached."
        ) from error


def _split_ingredients(ingredient_text):
    """
    Split an ingredient declaration at commas outside
    parentheses.

    This preserves commas inside parenthetical sections.
    The resulting names remain community-sourced.
    """

    if not ingredient_text:
        return []

    ingredients = []
    current = []
    depth = 0

    for character in ingredient_text:

        if character == "(":
            depth += 1

        elif character == ")" and depth > 0:
            depth -= 1

        if character == "," and depth == 0:

            ingredient = "".join(current).strip()

            if ingredient:
                ingredients.append(ingredient)

            current = []

        else:
            current.append(character)

    final_ingredient = "".join(current).strip()

    if final_ingredient:
        ingredients.append(final_ingredient)

    return ingredients


def _extract_ingredients(product, source_url):
    """
    Extract available ingredient names.

    Prefer structured ingredient entries when present.
    Fall back to the original ingredient declaration.
    """

    extracted = []

    structured_ingredients = product.get("ingredients")

    if isinstance(structured_ingredients, list):

        for item in structured_ingredients:

            if isinstance(item, dict):

                name = (
                    item.get("text")
                    or item.get("name")
                    or item.get("id")
                )

            elif isinstance(item, str):
                name = item

            else:
                name = None

            if name and str(name).strip():

                extracted.append(
                    str(name).strip()
                )

    if not extracted:

        ingredient_text = (
            product.get("ingredients_text")
            or product.get("ingredients_text_en")
            or ""
        )

        extracted = _split_ingredients(
            ingredient_text
        )

    return [
        ProductIngredient(
            name=name,
            source=source_url,
            verification_status="community_sourced"
        )
        for name in extracted
    ]


def _identify_category(product):
    """
    Estimate the routine category from database category
    descriptions.

    This is a classification suggestion, not a verified
    manufacturer product classification.
    """

    categories = product.get("categories", "")

    if isinstance(categories, list):
        category_text = " ".join(categories).lower()
    else:
        category_text = str(categories).lower()

    category_tags = product.get("categories_tags", [])

    if isinstance(category_tags, list):
        category_text += " " + " ".join(
            str(tag).lower()
            for tag in category_tags
        )

    if "cleanser" in category_text or "cleansing" in category_text:
        return "cleanser"

    if "toner" in category_text:
        return "toner"

    if "serum" in category_text:
        return "serum"

    if "sunscreen" in category_text or "sun protection" in category_text:
        return "sunscreen"

    if "eye cream" in category_text or "eye-contour" in category_text:
        return "eye_cream"

    if "moisturizer" in category_text or "moisturiser" in category_text:
        return "moisturizer"

    if "treatment" in category_text:
        return "treatment"

    return "other"


def _normalise_product(product):
    """
    Convert an Open Beauty Facts record into the
    DERMA-SENSE identification response format.
    """

    product_name = (
        product.get("product_name")
        or product.get("product_name_en")
        or ""
    ).strip()

    if not product_name:
        return None

    brand = product.get("brands") or None

    if brand:
        brand = str(brand).split(",")[0].strip() or None

    barcode = product.get("code") or None

    source_url = (
        product.get("url")
        or (
            f"{BASE_URL}/product/{barcode}"
            if barcode
            else BASE_URL
        )
    )

    image_url = product.get("image_front_url") or None

    ingredients = _extract_ingredients(
        product,
        source_url
    )

    if ingredients:
        ingredient_completeness = "unknown"
    else:
        ingredient_completeness = "unavailable"

    return ProductIdentificationMatch(
        product_name=product_name,
        brand=brand,
        category=_identify_category(product),
        barcode=barcode,
        image_url=image_url,
        product_url=source_url,
        source_name="Open Beauty Facts",
        source_url=source_url,
        verification_status="community_sourced",
        ingredient_completeness=ingredient_completeness,
        ingredients=ingredients,
        requires_user_confirmation=True
    )


def _search_by_name(product_name):
    """
    Search using the legacy full-text endpoint.

    This endpoint is used only after an explicit search
    submission, not for automatic search-as-you-type.
    """

    parameters = {
        "search_terms": product_name,
        "search_simple": 1,
        "action": "process",
        "json": 1,
        "page_size": MAX_RESULTS,
        "fields": SEARCH_FIELDS
    }

    url = (
        f"{BASE_URL}/cgi/search.pl?"
        f"{urlencode(parameters)}"
    )

    response = _fetch_json(url)

    products = response.get("products", [])

    if not isinstance(products, list):
        return []

    return products[:MAX_RESULTS]


def _search_by_barcode(barcode):
    """
    Look up one product using its barcode.
    """

    if not barcode.isdigit():
        raise ValueError(
            "Barcode must contain digits only."
        )

    url = (
        f"{BASE_URL}/api/v2/product/"
        f"{barcode}.json?"
        f"{urlencode({'fields': SEARCH_FIELDS, 'product_type': 'beauty'})}"
    )

    response = _fetch_json(url)

    if response.get("status") != 1:
        return []

    product = response.get("product")

    if not isinstance(product, dict):
        return []

    return [product]


def identify_product(
    product_name=None,
    barcode=None
):
    """
    Identify a skincare product using Open Beauty Facts.

    Returns possible matches and their source information.

    External records are never automatically classified
    as manufacturer-confirmed.
    """

    product_name = (
        product_name.strip()
        if product_name
        else ""
    )

    barcode = (
        barcode.strip()
        if barcode
        else ""
    )

    if not product_name and not barcode:

        raise ValueError(
            "Enter a product name or barcode."
        )

    if barcode and not barcode.isdigit():

        raise ValueError(
            "Barcode must contain digits only."
        )

    query = product_name or barcode

    try:

        if barcode:
            products = _search_by_barcode(barcode)

        else:
            products = _search_by_name(product_name)

        matches = []

        seen = set()

        for product in products:

            if not isinstance(product, dict):
                continue

            match = _normalise_product(product)

            if match is None:
                continue

            identity = (
                match.barcode
                or (
                    match.product_name.lower(),
                    (match.brand or "").lower()
                )
            )

            if identity in seen:
                continue

            seen.add(identity)

            matches.append(match)

        return ProductIdentificationResponse(
            success=True,
            query=query,
            total_matches=len(matches),
            matches=matches,
            message=(
                "Possible product matches found. "
                "Confirm the exact product before adding it "
                "to your routine."
                if matches
                else
                "No matching product was found. "
                "You can enter your product details manually."
            )
        )

    except ProductDatabaseError:

        return ProductIdentificationResponse(
            success=False,
            query=query,
            total_matches=0,
            matches=[],
            message=(
                "Product identification is temporarily "
                "unavailable. You can still enter your "
                "product details manually."
            )
        )
