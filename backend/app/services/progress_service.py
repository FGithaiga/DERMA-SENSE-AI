
import hashlib
import json
import math
import shutil
import sqlite3

from datetime import datetime
from io import BytesIO
from pathlib import Path
from uuid import uuid4

from PIL import Image


# ---------------------------------------------------------
# DATABASE AND IMAGE STORAGE CONFIGURATION
# ---------------------------------------------------------

PROJECT_DIR = Path(__file__).resolve().parents[3]

DATABASE_PATH = (
    PROJECT_DIR / "database" / "dermasense_progress.db"
)

ASSESSMENT_IMAGE_DIR = (
    PROJECT_DIR / "uploads" / "assessment_images"
)

MAX_IMAGE_SIZE = 10 * 1024 * 1024

SUPPORTED_IMAGE_FORMATS = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
}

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


# ---------------------------------------------------------
# DATABASE MIGRATION
# ---------------------------------------------------------

def ensure_image_path_column():

    DATABASE_PATH.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with sqlite3.connect(DATABASE_PATH) as connection:

        table_exists = connection.execute(
            """
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
            AND name = 'skin_assessments'
            """
        ).fetchone()

        if not table_exists:
            return

        columns = connection.execute(
            "PRAGMA table_info(skin_assessments)"
        ).fetchall()

        column_names = {
            column[1]
            for column in columns
        }

        if "image_path" not in column_names:

            connection.execute(
                """
                ALTER TABLE skin_assessments
                ADD COLUMN image_path TEXT
                """
            )

            print(
                "Skin assessment image_path column added."
            )


# ---------------------------------------------------------
# PRIVATE IMAGE STORAGE HELPERS
# ---------------------------------------------------------

def _get_user_image_directory(user_id):

    if not isinstance(user_id, str) or not user_id.strip():
        raise ValueError("User ID is required.")

    user_hash = hashlib.sha256(
        user_id.strip().encode("utf-8")
    ).hexdigest()

    return ASSESSMENT_IMAGE_DIR / user_hash


def _get_safe_image_path(image_path):

    if not image_path:
        return None

    candidate = Path(image_path)

    if not candidate.is_absolute():
        candidate = PROJECT_DIR / candidate

    candidate = candidate.resolve()

    image_root = ASSESSMENT_IMAGE_DIR.resolve()

    try:
        candidate.relative_to(image_root)
    except ValueError:
        raise ValueError(
            "Assessment image path is outside the permitted directory."
        )

    return candidate


def save_assessment_image(user_id, contents):

    if not contents:
        raise ValueError("The assessment image is empty.")

    if len(contents) > MAX_IMAGE_SIZE:
        raise ValueError(
            "Image size must not exceed 10 MB."
        )

    try:
        with Image.open(BytesIO(contents)) as image:

            image_format = image.format

            image.verify()

    except Exception as error:
        raise ValueError(
            "Please upload a valid JPEG, PNG or WEBP image."
        ) from error

    extension = SUPPORTED_IMAGE_FORMATS.get(
        image_format
    )

    if not extension:
        raise ValueError(
            "Only JPEG, PNG and WEBP images are supported."
        )

    user_directory = _get_user_image_directory(user_id)

    user_directory.mkdir(
        parents=True,
        exist_ok=True
    )

    filename = f"{uuid4().hex}{extension}"

    image_path = user_directory / filename

    image_path.write_bytes(contents)

    return image_path.relative_to(
        PROJECT_DIR
    ).as_posix()


def delete_assessment_image(image_path):

    if not image_path:
        return

    path = _get_safe_image_path(image_path)

    if path.exists() and path.is_file():
        path.unlink()


def get_assessment_image_path(user_id, assessment_id):

    if not user_id or not str(user_id).strip():
        raise ValueError("User ID is required.")

    ensure_image_path_column()

    with sqlite3.connect(DATABASE_PATH) as connection:

        row = connection.execute(
            """
            SELECT image_path
            FROM skin_assessments
            WHERE assessment_id = ?
            AND user_id = ?
            """,
            (
                assessment_id,
                str(user_id).strip()
            )
        ).fetchone()

    if not row or not row[0]:
        return None

    path = _get_safe_image_path(row[0])

    expected_directory = (
        _get_user_image_directory(str(user_id)).resolve()
    )

    if path.parent != expected_directory:
        raise ValueError(
            "Assessment image does not belong to this user."
        )

    if not path.is_file():
        return None

    return path


def delete_user_assessment_images(user_id):

    user_directory = _get_user_image_directory(user_id)

    if not user_directory.exists():
        return

    expected_parent = ASSESSMENT_IMAGE_DIR.resolve()

    resolved_directory = user_directory.resolve()

    if resolved_directory.parent != expected_parent:
        raise ValueError(
            "Invalid user image directory."
        )

    if user_directory.is_symlink():
        user_directory.unlink()
    else:
        shutil.rmtree(user_directory)


# ---------------------------------------------------------
# ASSESSMENT VALIDATION
# ---------------------------------------------------------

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


# ---------------------------------------------------------
# SAVE SKIN ASSESSMENT
# ---------------------------------------------------------

def save_skin_assessment(
    user_id,
    predicted_skin_type,
    probabilities,
    concerns=None,
    notes="",
    assessment_method="ai",
    affected_regions=None,
    image_path=None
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

    if image_path:
        safe_path = _get_safe_image_path(image_path)

        expected_directory = (
            _get_user_image_directory(user_id).resolve()
        )

        if safe_path.parent != expected_directory:
            raise ValueError(
                "Assessment image does not belong to this user."
            )

        if not safe_path.is_file():
            raise ValueError(
                "Assessment image file does not exist."
            )

    ensure_image_path_column()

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
                affected_regions,
                image_path
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id.strip(),
                assessment_date,
                predicted_skin_type,
                json.dumps(probabilities),
                json.dumps(concerns),
                notes,
                assessment_method,
                json.dumps(affected_regions),
                image_path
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
        "notes": notes,
        "image_url": (
            f"/api/v1/progress/history/{assessment_id}/image"
            if image_path
            else None
        )
    }


# ---------------------------------------------------------
# GET SKIN ASSESSMENT HISTORY
# ---------------------------------------------------------

def get_skin_progress(user_id):

    if not user_id or not user_id.strip():
        raise ValueError("User ID is required.")

    ensure_image_path_column()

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
                affected_regions,
                image_path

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

        image_path = assessment.pop("image_path", None)

        assessment["image_url"] = (
            f"/api/v1/progress/history/{assessment['assessment_id']}/image"
            if image_path
            else None
        )

        history.append(assessment)

    return history


# ---------------------------------------------------------
# GENERATE SKIN PROGRESS SUMMARY
# ---------------------------------------------------------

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


# ---------------------------------------------------------
# INITIALIZE SERVICE
# ---------------------------------------------------------

ensure_image_path_column()

print("DERMA-SENSE SKIN PROGRESS SERVICE READY")
print("Database:", DATABASE_PATH)
print("Assessment image storage:", ASSESSMENT_IMAGE_DIR)
