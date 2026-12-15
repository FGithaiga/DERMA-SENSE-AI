
from pathlib import Path

import numpy as np
import tensorflow as tf
from PIL import Image


# Project directory
PROJECT_DIR = Path(__file__).resolve().parents[3]

# Existing trained model
MODEL_PATH = PROJECT_DIR / "models" / "derma_sense_skin_type_final.keras"

# Model configuration
CLASS_NAMES = [
    "combination",
    "dry",
    "normal",
    "oily"
]

IMAGE_SIZE = (224, 224)

# Load the model once and reuse it
_skin_model = None


def get_skin_model():
    global _skin_model

    if _skin_model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Skin assessment model not found: {MODEL_PATH}"
            )

        _skin_model = tf.keras.models.load_model(
            MODEL_PATH,
            compile=False
        )

    return _skin_model


def preprocess_skin_image(image_file):
    image = Image.open(image_file).convert("RGB")
    image = image.resize(IMAGE_SIZE)

    image_array = np.asarray(image, dtype=np.float32)
    image_array = np.expand_dims(image_array, axis=0)

    return image_array


def predict_skin_type(image_file):
    model = get_skin_model()

    image_array = preprocess_skin_image(image_file)

    predictions = model.predict(image_array, verbose=0)[0]

    if len(predictions) != len(CLASS_NAMES):
        raise ValueError(
            "Model output does not match the configured skin classes."
        )

    probabilities = {
        class_name: float(probability)
        for class_name, probability in zip(
            CLASS_NAMES,
            predictions
        )
    }

    predicted_index = int(np.argmax(predictions))
    predicted_skin_type = CLASS_NAMES[predicted_index]

    return {
        "predicted_skin_type": predicted_skin_type,
        "probabilities": probabilities,
        "supported_classes": CLASS_NAMES,
        "disclaimer": (
            "This is an AI estimate, not a clinical diagnosis. "
            "The current model supports four skin categories."
        )
    }
