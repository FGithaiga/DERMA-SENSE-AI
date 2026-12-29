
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
        "image_url": "https://kaneen.com/media/catalog/product/P/U/PURITO-Seoul-Mighty-Bamboo-Panthenol-Cream-100-ml-1.png?auto=webp&fit=cover&format=png&height=800&width=640",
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
        "image_url": "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1669825982-la-roche-posay-double-repair-moisturizer-1669825953.png?crop=0.668xw%3A1.00xh%3B0.155xw",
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
        "image_url": "https://media.ulta.com/i/ulta/2254422?fmt=auto&h=1080&w=1080",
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
        "image_url": "https://i5.walmartimages.com/seo/COSRX-The-Ceramide-Skin-Barrier-Moisturizer-2-7-oz_c54e8334-b606-4ea2-bad1-f4930c5128fc.1355cb7f2752ccd85d3c0edab26383ce.jpeg",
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
        "image_url": "https://i5.walmartimages.com/seo/CeraVe-Hydrating-Facial-Cleanser-Daily-Face-Wash-for-Normal-to-Dry-Skin-12-fl-oz_816d7d00-d5cd-4f13-9ec2-aaae4e0c7260.cb967bb8b833b9aff1a6fd7979cf5687.jpeg?odnBg=FFFFFF&odnHeight=640&odnWidth=640",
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
        "image_url": "https://static.wixstatic.com/media/c3f7ce_080d28ccbd584c0caa760f3ebfcc7a6a~mv2.png/v1/fill/w_800%2Ch_800%2Cal_c%2Cq_90%2Cenc_auto/c3f7ce_080d28ccbd584c0caa760f3ebfcc7a6a~mv2.png",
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

print("\nProduct image URLs:")
for _, product in products_df.iterrows():
    print(product["product_id"], "-", product["image_url"])
