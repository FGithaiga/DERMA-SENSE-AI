
from backend.app.data.product_catalogue import products_df


# Standardise different ways users may describe the same concern.
CONCERN_ALIASES = {
    "dry skin": "dryness",
    "dryness": "dryness",
    "dehydrated skin": "dehydration",
    "dehydration": "dehydration",
    "oily skin": "oiliness",
    "excess oil": "oiliness",
    "oiliness": "oiliness",
    "sensitive skin": "sensitivity",
    "sensitivity": "sensitivity",
    "skin barrier": "barrier_support",
    "damaged skin barrier": "barrier_support",
    "barrier support": "barrier_support",
    "uneven skin tone": "hyperpigmentation",
    "dark spots": "hyperpigmentation",
    "hyperpigmentation": "hyperpigmentation",
    "pimples": "acne",
    "breakouts": "acne",
    "acne": "acne",
    "redness": "redness",
    "fine lines": "fine_lines",
    "wrinkles": "fine_lines",
    "rough texture": "texture",
    "texture": "texture",
    "dull skin": "dullness",
    "dullness": "dullness",
}


def normalise_concern(concern):
    value = concern.lower().strip()
    return CONCERN_ALIASES.get(value, value)


def recommend_skincare_products(
    skin_type,
    concerns=None,
    excluded_ingredients=None,
    top_n=5
):
    supported_skin_types = [
        "normal",
        "dry",
        "oily",
        "combination",
        "combination_normal_oily",
        "combination_dry_normal"
    ]

    if skin_type not in supported_skin_types:
        raise ValueError("Unsupported skin type.")

    if top_n < 1 or top_n > 20:
        raise ValueError("top_n must be between 1 and 20.")

    concerns = concerns or []
    excluded_ingredients = excluded_ingredients or []

    concerns = [
        normalise_concern(item)
        for item in concerns
        if item.strip()
    ]

    excluded_ingredients = [
        item.lower().strip()
        for item in excluded_ingredients
        if item.strip()
    ]

    recommendations = []

    for _, product in products_df.iterrows():

        suitable_types = product["suitable_skin_types"]

        ingredients = [
            item.lower()
            for item in product["ingredients"]
        ]

        product_concerns = [
            item.lower()
            for item in product["target_concerns"]
        ]

        # Exclude products containing ingredients
        # the user wants to avoid.
        if any(
            excluded in ingredient
            for excluded in excluded_ingredients
            for ingredient in ingredients
        ):
            continue

        score = 0
        reasons = []

        # Skin type compatibility.
        if skin_type in suitable_types:
            score += 5
            reasons.append(
                "Suitable for the selected skin type."
            )

        # Concern compatibility.
        matched_concerns = [
            concern for concern in set(concerns)
            if concern in product_concerns
        ]

        # When concerns are selected, only recommend
        # products matching at least one selected concern.
        if concerns and not matched_concerns:
            continue

        score += len(matched_concerns) * 3

        for concern in matched_concerns:
            reasons.append(
                f"Matches the selected concern: {concern}."
            )

        # Do not recommend products incompatible
        # with the selected skin type.
        if skin_type not in suitable_types:
            continue

        if score == 0:
            continue

        recommendations.append({
            "product_id": product["product_id"],
            "product": product["name"],
            "category": product["category"],
            "brand": product["brand"],
            "score": score,
            "reasons": reasons,
            "ingredients": product["ingredients"],
            "description": product["description"],
            "price_kes": product["price_kes"],
            "retailer": product["retailer"],
            "product_url": product["product_url"],
            "demo_item": product["demo_item"]
        })

    recommendations.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    return recommendations[:top_n]
