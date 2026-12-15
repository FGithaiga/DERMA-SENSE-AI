
import json
import math
import sqlite3

from datetime import datetime
from pathlib import Path


# Database configuration
PROJECT_DIR = Path(__file__).resolve().parents[3]

DATABASE_PATH = (
    PROJECT_DIR / "database" / "dermasense_progress.db"
)

CLASS_NAMES = [
    "combination",
    "dry",
    "normal",
    "oily"
]

ASSESSMENT_METHODS = ["ai", "manual"]

FACIAL_REGIONS = [
    "forehead",
    "nose",
    "chin",
    "left_cheek",
    "right_cheek",
    "eye_area",
    "jawline",
    "full_face"
]


def validate_probabilities(probabilities, assessment_method):

    if not isinstance(probabilities, dict):
        raise ValueError("Probabilities must be a dictionary.")

    if assessment_method == "manual":
        if probabilities:
            raise ValueError(
                "Manual assessments must not contain AI probabilities."
            )
        return

    if set(probabilities.keys()) != set(CLASS_NAMES):
        raise ValueError("Probability classes do not match.")

    probability_values = list(probabilities.values())

    if not all(
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value)
        and 0 <= value <= 1
        for value in probability_values
    ):
        raise ValueError("Invalid probability values.")

    if not math.isclose(
        sum(probability_values),
        1.0,
        abs_tol=0.02
    ):
        raise ValueError(
            "Probabilities must sum approximately to 1."
        )


def validate_assessment_method(assessment_method):

    if assessment_method not in ASSESSMENT_METHODS:
        raise ValueError("Invalid assessment method.")


def validate_affected_regions(affected_regions):

    if not isinstance(affected_regions, list):
        raise ValueError("Affected regions must be a list.")

    invalid_regions = [
        region
        for region in affected_regions
        if region not in FACIAL_REGIONS
    ]

    if invalid_regions:
        raise ValueError(
            f"Invalid facial regions: {invalid_regions}"
        )

    return affected_regions


def save_skin_assessment(
    user_id,
    predicted_skin_type,
    probabilities,
    concerns=None,
    notes="",
    assessment_method="ai",
    affected_regions=None
):

    if not user_id or not user_id.strip():
        raise ValueError("User ID is required.")

    if predicted_skin_type not in CLASS_NAMES:
        raise ValueError("Invalid predicted skin type.")

    validate_assessment_method(assessment_method)

    validate_probabilities(
        probabilities,
        assessment_method
    )

    affected_regions = validate_affected_regions(
        affected_regions or []
    )

    concerns = concerns or []

    if not isinstance(concerns, list):
        raise ValueError("Concerns must be a list.")

    if not isinstance(notes, str):
        raise ValueError("Notes must be text.")

    assessment_date = datetime.now().isoformat(
        timespec="seconds"
    )

    with sqlite3.connect(DATABASE_PATH) as connection:

        cursor = connection.execute(
            """
            INSERT INTO skin_assessments (
                user_id,
                assessment_date,
                predicted_skin_type,
                probabilities,
                concerns,
                notes,
                assessment_method,
                affected_regions
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id.strip(),
                assessment_date,
                predicted_skin_type,
                json.dumps(probabilities),
                json.dumps(concerns),
                notes,
                assessment_method,
                json.dumps(affected_regions)
            )
        )

        assessment_id = cursor.lastrowid

    return {
        "assessment_id": assessment_id,
        "user_id": user_id.strip(),
        "assessment_date": assessment_date,
        "predicted_skin_type": predicted_skin_type,
        "assessment_method": assessment_method,
        "probabilities": probabilities,
        "concerns": concerns,
        "affected_regions": affected_regions,
        "notes": notes
    }


def get_skin_progress(user_id):

    if not user_id or not user_id.strip():
        raise ValueError("User ID is required.")

    with sqlite3.connect(DATABASE_PATH) as connection:

        connection.row_factory = sqlite3.Row

        rows = connection.execute(
            """
            SELECT
                assessment_id,
                user_id,
                assessment_date,
                predicted_skin_type,
                probabilities,
                concerns,
                notes,
                assessment_method,
                affected_regions

            FROM skin_assessments

            WHERE user_id = ?

            ORDER BY assessment_date ASC, assessment_id ASC
            """,
            (user_id.strip(),)
        ).fetchall()

    history = []

    for row in rows:

        assessment = dict(row)

        assessment["probabilities"] = json.loads(
            assessment["probabilities"] or "{}"
        )

        assessment["concerns"] = json.loads(
            assessment["concerns"] or "[]"
        )

        assessment["assessment_method"] = (
            assessment.get("assessment_method") or "ai"
        )

        assessment["affected_regions"] = json.loads(
            assessment.get("affected_regions") or "[]"
        )

        history.append(assessment)

    return history


def generate_skin_progress_summary(user_id):

    history = get_skin_progress(user_id)

    if not history:
        return None

    first = history[0]
    latest = history[-1]

    summary = {
        "user_id": user_id,
        "total_assessments": len(history),
        "first_assessment": first["assessment_date"],
        "latest_assessment": latest["assessment_date"],
        "initial_prediction": first["predicted_skin_type"],
        "latest_prediction": latest["predicted_skin_type"],
        "prediction_changed": (
            first["predicted_skin_type"]
            != latest["predicted_skin_type"]
        ),
        "latest_concerns": latest["concerns"]
    }

    summary["disclaimer"] = (
        "Changes in predicted skin type or model probabilities "
        "do not establish clinical improvement. Assessment "
        "conditions, lighting and model uncertainty can affect results."
    )

    return summary


print("DERMA-SENSE SKIN PROGRESS SERVICE READY")
print("Database:", DATABASE_PATH)
