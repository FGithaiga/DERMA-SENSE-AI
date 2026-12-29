
import json
import sqlite3

from datetime import datetime
from pathlib import Path


PROJECT_DIR = Path(__file__).resolve().parents[3]

DATABASE_PATH = (
    PROJECT_DIR / "database" / "dermasense_progress.db"
)

DAYS_OF_WEEK = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
]


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def get_legacy_scheduled_days(frequency):
    """
    Compatibility defaults for products created before
    explicit weekday selection was introduced.

    These are planner defaults, not skincare instructions.
    """

    if frequency == "daily":
        return DAYS_OF_WEEK.copy()

    if frequency == "two_to_three_times_weekly":
        return ["Monday", "Wednesday", "Friday"]

    if frequency == "weekly":
        return ["Sunday"]

    return []


def initialize_routine_tables():
    """
    Create routine tables and safely upgrade the existing
    personal_products table.

    Existing users, skin assessments and completion records
    are not deleted or recreated.
    """

    with get_connection() as connection:

        connection.execute("""
            CREATE TABLE IF NOT EXISTS personal_products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                catalogue_product_id TEXT,
                product_name TEXT NOT NULL,
                brand TEXT,
                category TEXT NOT NULL,
                ingredients TEXT NOT NULL DEFAULT '[]',
                usage_frequency TEXT NOT NULL DEFAULT 'unspecified',
                usage_time TEXT NOT NULL DEFAULT 'unspecified',
                instructions TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL
            )
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_personal_products_user
            ON personal_products(user_id)
        """)

        columns = connection.execute(
            "PRAGMA table_info(personal_products)"
        ).fetchall()

        column_names = {
            column["name"] for column in columns
        }

        if "scheduled_days" not in column_names:

            connection.execute("""
                ALTER TABLE personal_products
                ADD COLUMN scheduled_days TEXT
            """)

            existing_products = connection.execute("""
                SELECT id, usage_frequency
                FROM personal_products
                WHERE scheduled_days IS NULL
            """).fetchall()

            for product in existing_products:

                scheduled_days = get_legacy_scheduled_days(
                    product["usage_frequency"]
                )

                connection.execute(
                    """
                    UPDATE personal_products
                    SET scheduled_days = ?
                    WHERE id = ?
                    """,
                    (
                        json.dumps(scheduled_days),
                        product["id"]
                    )
                )

        connection.execute("""
            CREATE TABLE IF NOT EXISTS routine_weekday_completions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                product_id INTEGER NOT NULL,
                day_of_week TEXT NOT NULL,
                period TEXT NOT NULL,
                completed INTEGER NOT NULL DEFAULT 0,
                updated_at TEXT NOT NULL,

                UNIQUE(
                    user_id,
                    product_id,
                    day_of_week,
                    period
                )
            )
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_weekday_completions_user
            ON routine_weekday_completions(user_id)
        """)


def row_to_product(row):
    product = dict(row)

    product["ingredients"] = json.loads(
        product.get("ingredients") or "[]"
    )

    product["scheduled_days"] = json.loads(
        product.get("scheduled_days") or "[]"
    )

    return product


def get_user_products(user_id):
    initialize_routine_tables()

    with get_connection() as connection:

        rows = connection.execute(
            """
            SELECT *
            FROM personal_products
            WHERE user_id = ?
            ORDER BY created_at DESC, id DESC
            """,
            (user_id,)
        ).fetchall()

    return [
        row_to_product(row)
        for row in rows
    ]


def add_personal_product(user_id, product_data):
    initialize_routine_tables()

    created_at = datetime.now().isoformat(
        timespec="seconds"
    )

    scheduled_days = product_data.scheduled_days

    if scheduled_days is None:
        scheduled_days = get_legacy_scheduled_days(
            product_data.usage_frequency
        )

    scheduled_days = [
        day
        for day in DAYS_OF_WEEK
        if day in scheduled_days
    ]

    with get_connection() as connection:

        cursor = connection.execute(
            """
            INSERT INTO personal_products (
                user_id,
                catalogue_product_id,
                product_name,
                brand,
                category,
                ingredients,
                usage_frequency,
                usage_time,
                instructions,
                created_at,
                scheduled_days
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                product_data.catalogue_product_id,
                product_data.product_name.strip(),
                (
                    product_data.brand.strip()
                    if product_data.brand
                    else None
                ),
                product_data.category,
                json.dumps(product_data.ingredients),
                product_data.usage_frequency,
                product_data.usage_time,
                product_data.instructions.strip(),
                created_at,
                json.dumps(scheduled_days)
            )
        )

        product_id = cursor.lastrowid

    return get_personal_product(user_id, product_id)


def get_personal_product(user_id, product_id):
    initialize_routine_tables()

    with get_connection() as connection:

        row = connection.execute(
            """
            SELECT *
            FROM personal_products
            WHERE id = ? AND user_id = ?
            """,
            (product_id, user_id)
        ).fetchone()

    if row is None:
        return None

    return row_to_product(row)


def update_personal_product(user_id, product_id, update_data):
    """
    Update only the supplied fields.

    Does not delete or recreate the product.
    Existing completion records are preserved.
    """

    initialize_routine_tables()

    existing_product = get_personal_product(
        user_id,
        product_id
    )

    if existing_product is None:
        return None

    allowed_fields = {
        "product_name",
        "brand",
        "category",
        "ingredients",
        "usage_frequency",
        "usage_time",
        "scheduled_days",
        "instructions",
        "catalogue_product_id"
    }

    updates = {
        key: value
        for key, value in update_data.items()
        if key in allowed_fields
    }

    if not updates:
        return existing_product

    if "product_name" in updates:
        if updates["product_name"] is not None:
            updates["product_name"] = updates["product_name"].strip()

    if "brand" in updates:
        if updates["brand"] is not None:
            updates["brand"] = updates["brand"].strip() or None

    if "instructions" in updates:
        if updates["instructions"] is not None:
            updates["instructions"] = updates["instructions"].strip()

    if "ingredients" in updates:
        if updates["ingredients"] is not None:
            updates["ingredients"] = json.dumps(
                updates["ingredients"]
            )

    if "scheduled_days" in updates:
        if updates["scheduled_days"] is not None:
            updates["scheduled_days"] = json.dumps([
                day
                for day in DAYS_OF_WEEK
                if day in updates["scheduled_days"]
            ])
        else:
            updates["scheduled_days"] = json.dumps([])

    column_names = list(updates.keys())

    assignments = ", ".join(
        f"{column} = ?"
        for column in column_names
    )

    values = [
        updates[column]
        for column in column_names
    ]

    values.extend([
        product_id,
        user_id
    ])

    with get_connection() as connection:

        connection.execute(
            f"""
            UPDATE personal_products
            SET {assignments}
            WHERE id = ? AND user_id = ?
            """,
            values
        )

    return get_personal_product(user_id, product_id)


def delete_personal_product(user_id, product_id):
    initialize_routine_tables()

    with get_connection() as connection:

        cursor = connection.execute(
            """
            DELETE FROM personal_products
            WHERE id = ? AND user_id = ?
            """,
            (product_id, user_id)
        )

        if cursor.rowcount == 0:
            return False

        connection.execute(
            """
            DELETE FROM routine_completions
            WHERE product_id = ? AND user_id = ?
            """,
            (product_id, user_id)
        )

        connection.execute(
            """
            DELETE FROM routine_weekday_completions
            WHERE product_id = ? AND user_id = ?
            """,
            (product_id, user_id)
        )

    return True


def get_product_periods(product):
    usage_time = product["usage_time"]

    if usage_time == "morning":
        return ["morning"]

    if usage_time == "evening":
        return ["evening"]

    if usage_time == "both":
        return ["morning", "evening"]

    return []


def save_routine_completion(
    user_id,
    product_id,
    day_of_week,
    period,
    completed
):
    initialize_routine_tables()

    if day_of_week not in DAYS_OF_WEEK:
        raise ValueError("Invalid weekday.")

    if period not in ("morning", "evening"):
        raise ValueError("Invalid routine period.")

    product = get_personal_product(
        user_id,
        product_id
    )

    if product is None:
        raise ValueError(
            "Product not found in your collection."
        )

    if day_of_week not in product["scheduled_days"]:
        raise ValueError(
            "This product is not scheduled for that weekday."
        )

    allowed_periods = get_product_periods(product)

    if period not in allowed_periods:
        raise ValueError(
            "This product is not scheduled for that period."
        )

    updated_at = datetime.now().isoformat(
        timespec="seconds"
    )

    with get_connection() as connection:

        connection.execute(
            """
            INSERT INTO routine_weekday_completions (
                user_id,
                product_id,
                day_of_week,
                period,
                completed,
                updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?)

            ON CONFLICT(
                user_id,
                product_id,
                day_of_week,
                period
            )
            DO UPDATE SET
                completed = excluded.completed,
                updated_at = excluded.updated_at
            """,
            (
                user_id,
                product_id,
                day_of_week,
                period,
                int(completed),
                updated_at
            )
        )

    return True


def get_weekly_routine(user_id):
    initialize_routine_tables()

    products = get_user_products(user_id)

    with get_connection() as connection:

        completion_rows = connection.execute(
            """
            SELECT
                product_id,
                day_of_week,
                period,
                completed
            FROM routine_weekday_completions
            WHERE user_id = ?
            """,
            (user_id,)
        ).fetchall()

    completions = {
        (
            row["product_id"],
            row["day_of_week"],
            row["period"]
        ): bool(row["completed"])
        for row in completion_rows
    }

    category_order = {
        "cleanser": 1,
        "toner": 2,
        "serum": 3,
        "treatment": 4,
        "eye_cream": 5,
        "moisturizer": 6,
        "sunscreen": 7,
        "other": 8
    }

    days = []
    unscheduled_products = []

    for product in products:

        if (
            not product["scheduled_days"]
            or not get_product_periods(product)
        ):
            unscheduled_products.append(product)

    for day_name in DAYS_OF_WEEK:

        morning_items = []
        evening_items = []

        for product in products:

            if day_name not in product["scheduled_days"]:
                continue

            periods = get_product_periods(product)

            for period in periods:

                item = {
                    "product_id": product["id"],
                    "product_name": product["product_name"],
                    "brand": product["brand"],
                    "category": product["category"],
                    "instructions": product["instructions"],
                    "completed": completions.get(
                        (
                            product["id"],
                            day_name,
                            period
                        ),
                        False
                    )
                }

                if period == "morning":
                    morning_items.append(item)

                elif period == "evening":
                    evening_items.append(item)

        morning_items.sort(
            key=lambda item: category_order.get(
                item["category"], 8
            )
        )

        evening_items.sort(
            key=lambda item: category_order.get(
                item["category"], 8
            )
        )

        days.append({
            "day_of_week": day_name,

            "morning": {
                "period": "morning",
                "items": morning_items
            },

            "evening": {
                "period": "evening",
                "items": evening_items
            }
        })

    return {
        "success": True,
        "days": days,
        "unscheduled_products": unscheduled_products,

        "disclaimer": (
            "This planner organises products according to the "
            "weekdays and periods selected by the user. These "
            "schedules are not medical recommendations. Follow "
            "manufacturer instructions. Ingredient compatibility "
            "and skincare safety are not guaranteed."
        )
    }
