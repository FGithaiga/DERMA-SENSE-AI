
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Save,
  ScanFace,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MIN_IMAGE_DIMENSION = 64;
const MAX_IMAGE_DIMENSION = 6000;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const ALLOWED_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
];

const SKIN_TYPES = [
  "combination",
  "dry",
  "normal",
  "oily",
];

function formatSkinType(value) {
  if (!value) return "Unknown";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function Assessment() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [assessment, setAssessment] = useState(null);

  const [concerns, setConcerns] = useState([]);
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const validateImage = (file) => {
    if (!file) {
      return "Please select an image.";
    }

    const extension = file.name
      .split(".")
      .pop()
      .toLowerCase();

    if (
      !ALLOWED_TYPES.includes(file.type) ||
      !ALLOWED_EXTENSIONS.includes(extension)
    ) {
      return "Please upload a JPG, JPEG, PNG or WEBP image.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "The image must not exceed 10 MB.";
    }

    if (file.size === 0) {
      return "The selected image is empty.";
    }

    return null;
  };

  const handleFileSelection = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");
    setAssessment(null);
    setSaved(false);

    if (!file) return;

    const validationError = validateImage(file);

    if (validationError) {
      setError(validationError);
      event.target.value = "";
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      if (
        image.width < MIN_IMAGE_DIMENSION ||
        image.height < MIN_IMAGE_DIMENSION
      ) {
        setError("Image dimensions must be at least 64 × 64 pixels.");
        URL.revokeObjectURL(imageUrl);
        event.target.value = "";
        return;
      }

      if (
        image.width > MAX_IMAGE_DIMENSION ||
        image.height > MAX_IMAGE_DIMENSION
      ) {
        setError("Image dimensions must not exceed 6000 × 6000 pixels.");
        URL.revokeObjectURL(imageUrl);
        event.target.value = "";
        return;
      }

      setSelectedFile(file);
      setPreview(imageUrl);
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      setError("The selected file could not be read as an image.");
      event.target.value = "";
    };

    image.src = imageUrl;
  };

  const removeImage = () => {
    setSelectedFile(null);
    setPreview(null);
    setAssessment(null);
    setError("");
    setSuccess("");
    setSaved(false);

    const input = document.getElementById("skin-image");

    if (input) {
      input.value = "";
    }
  };

  const handleConcernChange = (concern) => {
    setConcerns((previous) =>
      previous.includes(concern)
        ? previous.filter((item) => item !== concern)
        : [...previous, concern]
    );

    setSaved(false);
  };

  const handlePrediction = async () => {
    if (!selectedFile) {
      setError("Please select a facial image first.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    setAssessment(null);
    setSaved(false);

    try {
      const formData = new FormData();

      formData.append("file", selectedFile);

      const result = await apiRequest(
        "/api/v1/analysis/predict",
        {
          method: "POST",
          body: formData,
        },
        token
      );

      if (
        !result?.success ||
        !SKIN_TYPES.includes(result.predicted_skin_type) ||
        !result.probabilities
      ) {
        throw new Error(
          "The server returned an invalid assessment result."
        );
      }

      setAssessment(result);
    } catch (err) {
      setError(
        err.message || "Unable to analyse the image. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAssessment = async () => {
    if (!assessment) {
      setError("Please complete the skin assessment first.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const result = await apiRequest(
        "/api/v1/progress/save",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            predicted_skin_type: assessment.predicted_skin_type,
            probabilities: assessment.probabilities,
            concerns,
            notes,
          }),
        },
        token
      );

      if (!result?.success) {
        throw new Error("The assessment could not be saved.");
      }

      setSaved(true);
      setSuccess("Your skin assessment has been saved successfully.");
    } catch (err) {
      setError(
        err.message || "Unable to save your assessment."
      );
    } finally {
      setSaving(false);
    }
  };

  const probabilityEntries = assessment
    ? Object.entries(assessment.probabilities)
    : [];

  return (
    <main className="assessment-page">
      <style>{`
        .assessment-page {
          min-height: 100vh;
          padding: 40px 24px;
          background: #F5F1F8;
          color: #35283F;
          font-family: 'DM Sans', sans-serif;
        }

        .assessment-container {
          width: 100%;
          max-width: 1000px;
          margin: 0 auto;
        }

        .assessment-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 28px;
          border: none;
          background: none;
          color: #76558F;
          font-weight: 600;
          cursor: pointer;
        }

        .assessment-heading {
          margin-bottom: 30px;
        }

        .assessment-heading h1 {
          margin: 0 0 10px;
          font-size: 32px;
          color: #35283F;
        }

        .assessment-heading p {
          color: #756A7D;
          line-height: 1.6;
        }

        .assessment-card {
          padding: 30px;
          margin-bottom: 24px;
          background: #FFFFFF;
          border: 1px solid #E8E0EF;
          border-radius: 18px;
        }

        .assessment-card h2 {
          margin: 0 0 10px;
          font-size: 20px;
        }

        .assessment-muted {
          color: #756A7D;
          font-size: 14px;
          line-height: 1.6;
        }

        .upload-area {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 230px;
          padding: 24px;
          margin-top: 20px;
          border: 2px dashed #D8C9E8;
          border-radius: 14px;
          text-align: center;
          background: #FAF8FC;
        }

        .upload-icon {
          color: #76558F;
          margin-bottom: 12px;
        }

        .upload-button {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin-top: 16px;
          padding: 12px 22px;
          border: none;
          border-radius: 9px;
          background: #76558F;
          color: #FFFFFF;
          font-weight: 600;
          cursor: pointer;
        }

        .upload-button:hover {
          background: #604174;
        }

        .assessment-file-input {
          display: none;
        }

        .image-preview {
          position: relative;
          max-width: 380px;
          margin: 20px auto 0;
        }

        .image-preview img {
          display: block;
          width: 100%;
          max-height: 380px;
          object-fit: contain;
          border-radius: 12px;
          background: #F5F1F8;
        }

        .remove-image {
          position: absolute;
          top: 10px;
          right: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border: none;
          border-radius: 50%;
          background: #FFFFFF;
          color: #35283F;
          cursor: pointer;
        }

        .assessment-primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: 100%;
          margin-top: 22px;
          padding: 15px;
          border: none;
          border-radius: 10px;
          background: #76558F;
          color: #FFFFFF;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
        }

        .assessment-primary-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .assessment-result {
          margin-top: 24px;
          padding: 24px;
          border: 1px solid #D8C9E8;
          border-radius: 14px;
          background: #FAF8FC;
        }

        .result-type {
          margin: 12px 0;
          color: #76558F;
          font-size: 30px;
          font-weight: 800;
        }

        .probability-row {
          margin-top: 18px;
        }

        .probability-label {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 7px;
          font-size: 14px;
        }

        .probability-track {
          height: 10px;
          overflow: hidden;
          border-radius: 20px;
          background: #E8E0EF;
        }

        .probability-fill {
          height: 100%;
          border-radius: 20px;
          background: #76558F;
        }

        .concerns-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-top: 18px;
        }

        .concern-option {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 13px;
          border: 1px solid #E8E0EF;
          border-radius: 9px;
          color: #35283F;
          cursor: pointer;
        }

        .concern-option input {
          accent-color: #76558F;
        }

        .assessment-notes {
          width: 100%;
          min-height: 100px;
          box-sizing: border-box;
          padding: 13px;
          margin-top: 16px;
          border: 1px solid #E8E0EF;
          border-radius: 9px;
          font: inherit;
          resize: vertical;
        }

        .assessment-message {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 13px;
          margin: 16px 0;
          border-radius: 9px;
          font-size: 14px;
          line-height: 1.5;
        }

        .assessment-error {
          background: #FFF0F0;
          color: #A52D36;
        }

        .assessment-success {
          background: #EDF8F0;
          color: #246B3A;
        }

        .assessment-disclaimer {
          margin-top: 22px;
          color: #756A7D;
          font-size: 12px;
          line-height: 1.6;
        }

        @media (max-width: 600px) {
          .assessment-page {
            padding: 24px 15px;
          }

          .assessment-card {
            padding: 20px;
          }

          .assessment-heading h1 {
            font-size: 26px;
          }

          .concerns-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="assessment-container">

        <button
          className="assessment-back"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <header className="assessment-heading">
          <h1>Skin Assessment</h1>

          <p>
            Upload a clear facial image to receive an AI-assisted
            estimate of your skin type.
          </p>
        </header>

        <section className="assessment-card">

          <h2>Upload your facial image</h2>

          <p className="assessment-muted">
            Use a clear, front-facing image with good lighting.
            Avoid heavy filters and excessive shadows.
          </p>

          {!preview && (
            <div className="upload-area">

              <Camera
                className="upload-icon"
                size={42}
              />

              <strong>Select your facial image</strong>

              <p className="assessment-muted">
                JPG, JPEG, PNG or WEBP · Maximum 10 MB
              </p>

              <label
                htmlFor="skin-image"
                className="upload-button"
              >
                <Upload size={18} />
                Choose Image
              </label>

              <input
                id="skin-image"
                className="assessment-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileSelection}
              />

            </div>
          )}

          {preview && (
            <div className="image-preview">

              <img
                src={preview}
                alt="Selected facial image preview"
              />

              <button
                className="remove-image"
                onClick={removeImage}
                aria-label="Remove selected image"
                title="Remove image"
              >
                <X size={19} />
              </button>

              <p className="assessment-muted">
                {selectedFile?.name}
              </p>

              <label
                htmlFor="skin-image"
                className="upload-button"
              >
                Choose another image
              </label>

              <input
                id="skin-image"
                className="assessment-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileSelection}
              />

            </div>
          )}

          <button
            className="assessment-primary-button"
            onClick={handlePrediction}
            disabled={!selectedFile || loading}
          >
            {loading ? (
              <>
                <LoaderCircle size={19} />
                Analysing Image...
              </>
            ) : (
              <>
                <ScanFace size={19} />
                Analyse My Skin
              </>
            )}
          </button>

        </section>

        {error && (
          <div className="assessment-message assessment-error">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {assessment && (
          <section className="assessment-card">

            <h2>Assessment Results</h2>

            <p className="assessment-muted">
              Your AI-estimated skin type is:
            </p>

            <div className="assessment-result">

              <CheckCircle2
                size={28}
                color="#76558F"
              />

              <div className="result-type">
                {formatSkinType(assessment.predicted_skin_type)}
              </div>

              <p className="assessment-muted">
                Confidence probabilities
              </p>

              {probabilityEntries.map(([skinType, probability]) => {
                const percentage = Math.max(
                  0,
                  Math.min(100, Number(probability) * 100)
                );

                return (
                  <div
                    className="probability-row"
                    key={skinType}
                  >
                    <div className="probability-label">
                      <span>{formatSkinType(skinType)}</span>
                      <strong>{percentage.toFixed(2)}%</strong>
                    </div>

                    <div className="probability-track">
                      <div
                        className="probability-fill"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}

            </div>

            <p className="assessment-disclaimer">
              These percentages represent the model's prediction
              probabilities, not clinically verified certainty.
              Results are estimates and are not a substitute for
              professional dermatological advice.
            </p>

          </section>
        )}

        {assessment && (
          <section className="assessment-card">

            <h2>Skin Concerns</h2>

            <p className="assessment-muted">
              Select any concerns you would like to record
              alongside this assessment.
            </p>

            <div className="concerns-grid">

              {[
                "Acne",
                "Hyperpigmentation",
                "Fine lines",
                "Redness",
                "Dryness",
                "Sensitivity",
              ].map((concern) => (
                <label
                  className="concern-option"
                  key={concern}
                >
                  <input
                    type="checkbox"
                    checked={concerns.includes(concern)}
                    onChange={() => handleConcernChange(concern)}
                  />

                  {concern}
                </label>
              ))}

            </div>

            <textarea
              className="assessment-notes"
              placeholder="Optional notes about your skin..."
              value={notes}
              maxLength={2000}
              onChange={(event) => {
                setNotes(event.target.value);
                setSaved(false);
              }}
            />

            <button
              className="assessment-primary-button"
              onClick={handleSaveAssessment}
              disabled={saving || saved}
            >
              {saving ? (
                <>
                  <LoaderCircle size={19} />
                  Saving Assessment...
                </>
              ) : saved ? (
                <>
                  <CheckCircle2 size={19} />
                  Assessment Saved
                </>
              ) : (
                <>
                  <Save size={19} />
                  Save Assessment
                </>
              )}
            </button>

          </section>
        )}

        {success && (
          <div className="assessment-message assessment-success">
            <CheckCircle2 size={19} />
            {success}

            <button
              onClick={() => navigate("/dashboard")}
              style={{
                marginLeft: "auto",
                border: "none",
                background: "none",
                color: "inherit",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              View Dashboard
            </button>
          </div>
        )}

        <p className="assessment-disclaimer">
          DERMA-SENSE AI provides AI-assisted skincare guidance.
          It does not diagnose skin conditions or replace
          professional medical advice.
        </p>

      </div>
    </main>
  );
}

export default Assessment;
