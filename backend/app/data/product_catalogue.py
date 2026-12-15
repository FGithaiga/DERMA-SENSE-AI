
import pandas as pd

ALL_SKIN_TYPES = [
    "normal",
    "dry",
    "oily",
    "combination",
    "combination_normal_oily",
    "combination_dry_normal"
]

products_data = [
    {
        "product_id": "DS001",
        "name": "Mighty Bamboo Panthenol Cream",
        "category": "moisturizer",
        "brand": "Purito Seoul",
        "suitable_skin_types": [
            "normal", "dry", "combination",
            "combination_dry_normal"
        ],
        "target_concerns": [
            "dryness", "dehydration", "sensitivity",
            "redness", "barrier_support"
        ],
        "ingredients": [
            "panthenol", "squalane", "niacinamide",
            "bamboo extract", "sodium hyaluronate",
            "madecassoside"
        ],
        "description": (
            "A barrier-supporting moisturising cream "
            "with 10% panthenol, squalane and bamboo extract."
        ),
        "price_kes": None,
        "retailer": "Not specified",
        "product_url": "https://purito.com/product/mighty-bamboo-panthenol-cream/?sort=moisturizer",
        "demo_item": False
    },
    {
        "product_id": "DS002",
        "name": "Toleriane Double Repair Face Moisturizer",
        "category": "moisturizer",
        "brand": "La Roche-Posay",
        "suitable_skin_types": ALL_SKIN_TYPES,
        "target_concerns": [
            "dryness", "dehydration", "sensitivity",
            "barrier_support"
        ],
        "ingredients": [
            "ceramide-3", "niacinamide",
            "glycerin", "thermal water"
        ],
        "description": (
            "A daily facial moisturiser formulated with "
            "ceramide-3, niacinamide and glycerin."
        ),
        "price_kes": None,
        "retailer": "Not specified",
        "product_url": "https://www.laroche-posay.us/our-products/face/face-moisturizer/toleriane-double-repair-face-moisturizer-tolerianedoublerepair.html",
        "demo_item": False
    },
    {
        "product_id": "DS003",
        "name": "PM Facial Moisturizing Lotion",
        "category": "moisturizer",
        "brand": "CeraVe",
        "suitable_skin_types": ALL_SKIN_TYPES,
        "target_concerns": [
            "dryness", "dehydration", "oiliness",
            "sensitivity", "barrier_support"
        ],
        "ingredients": [
            "niacinamide", "hyaluronic acid",
            "ceramides"
        ],
        "description": (
            "A lightweight, oil-free night moisturiser "
            "with niacinamide, hyaluronic acid and three "
            "essential ceramides."
        ),
        "price_kes": None,
        "retailer": "Not specified",
        "product_url": "https://www.cerave.com/skincare/moisturizers/pm-facial-moisturizing-lotion",
        "demo_item": False
    },
    {
        "product_id": "DS004",
        "name": "The Ceramide Skin Barrier Moisturizer",
        "category": "moisturizer",
        "brand": "COSRX",
        "suitable_skin_types": [
            "normal", "dry", "combination",
            "combination_dry_normal"
        ],
        "target_concerns": [
            "dryness", "dehydration", "sensitivity",
            "redness", "barrier_support"
        ],
        "ingredients": [
            "ceramides", "cholesterol",
            "fatty acids", "hyaluronic acid",
            "panthenol", "allantoin"
        ],
        "description": (
            "A moisturiser formulated with ceramides, "
            "cholesterol, fatty acids and multiple forms "
            "of hyaluronic acid to support the skin barrier."
        ),
        "price_kes": None,
        "retailer": "Not specified",
        "product_url": "https://www.cosrx.com/products/the-ceramide-skin-barrier-moisturizer",
        "demo_item": False
    },
    {
        "product_id": "DS005",
        "name": "Hydrating Facial Cleanser",
        "category": "cleanser",
        "brand": "CeraVe",
        "suitable_skin_types": [
            "normal", "dry", "combination",
            "combination_dry_normal"
        ],
        "target_concerns": [
            "dryness", "dehydration", "sensitivity",
            "barrier_support"
        ],
        "ingredients": [
            "ceramides", "hyaluronic acid",
            "glycerin"
        ],
        "description": (
            "A non-foaming hydrating cleanser for normal "
            "to dry skin, formulated with ceramides "
            "and hyaluronic acid."
        ),
        "price_kes": None,
        "retailer": "Not specified",
        "product_url": "https://africa.cerave.com/en/our-products/cleansers/hydrating-cleanser",
        "demo_item": False
    },
    {
        "product_id": "DS006",
        "name": "Low pH Good Morning Gel Cleanser",
        "category": "cleanser",
        "brand": "COSRX",
        "suitable_skin_types": ALL_SKIN_TYPES,
        "target_concerns": [
            "oiliness", "acne", "texture",
            "dullness"
        ],
        "ingredients": [
            "betaine salicylate", "tea tree oil",
            "allantoin"
        ],
        "description": (
            "A mildly acidic gel cleanser designed to "
            "remove impurities without stripping the skin."
        ),
        "price_kes": None,
        "retailer": "Not specified",
        "product_url": "https://www.cosrx.com/products/low-pH-good-morning-gel-cleanser",
        "demo_item": False
    }
]

products_df = pd.DataFrame(products_data)

print("DERMA-SENSE AI PRODUCT CATALOGUE READY")
print("Total products:", len(products_df))

print("\nProducts by brand:")
print(products_df["brand"].value_counts())

print("\nProducts by category:")
print(products_df["category"].value_counts())

print("\nDemo products:", products_df["demo_item"].sum())

print("\nProduct links:")
for _, product in products_df.iterrows():
    print(product["product_id"], "-", product["product_url"])
