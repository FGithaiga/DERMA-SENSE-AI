
import { useEffect, useRef, useState } from "react";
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
  ImagePlus,
  RotateCcw,
  Sun,
  ShieldCheck,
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

const FACIAL_REGIONS = [
  { value: "forehead", label: "Forehead" },
  { value: "eye_area", label: "Eye area" },
  { value: "nose", label: "Nose" },
  { value: "left_cheek", label: "Left cheek" },
  { value: "right_cheek", label: "Right cheek" },
  { value: "jawline", label: "Jawline" },
  { value: "chin", label: "Chin" },
  { value: "full_face", label: "Full face" },
];

const SKIN_CONCERNS = [
  "Acne",
  "Hyperpigmentation",
  "Fine lines",
  "Redness",
  "Dryness",
  "Sensitivity",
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

  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [assessment, setAssessment] = useState(null);

  const [inputMode, setInputMode] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);

  const [concerns, setConcerns] = useState([]);
  const [affectedRegions, setAffectedRegions] = useState([]);
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saved, setSaved] = useState(false);

  // Release the camera when the page is closed or unmounted.
  useEffect(() => {
    return () => {
      if (cameraStreamRef.current) {
        cameraStreamRef.current
          .getTracks()
          .forEach((track) => track.stop());

        cameraStreamRef.current = null;
      }
    };
  }, []);

  // Attach the camera stream after the video element is rendered.
  useEffect(() => {
    if (cameraActive && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;

      videoRef.current.play().catch(() => {
        setError("Unable to start the camera preview.");
      });
    }
  }, [cameraActive]);

  // Release old image preview URLs.
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const validateImage = (file) => {
    if (!file) {
      return "Please select or capture an image.";
    }

    const extension = file.name
      .split(".")
      .pop()
      .toLowerCase();

    if (
      !ALLOWED_TYPES.includes(file.type) ||
      !ALLOWED_EXTENSIONS.includes(extension)
    ) {
      return "Please use a JPG, JPEG, PNG or WEBP image.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "The image must not exceed 10 MB.";
    }

    if (file.size === 0) {
      return "The selected image is empty.";
    }

    return null;
  };

  const processImageFile = (file) => {
    const validationError = validateImage(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      if (
        image.width < MIN_IMAGE_DIMENSION ||
        image.height < MIN_IMAGE_DIMENSION
      ) {
        URL.revokeObjectURL(imageUrl);
        setError("Image dimensions must be at least 64 × 64 pixels.");
        return;
      }

      if (
        image.width > MAX_IMAGE_DIMENSION ||
        image.height > MAX_IMAGE_DIMENSION
      ) {
        URL.revokeObjectURL(imageUrl);
        setError("Image dimensions must not exceed 6000 × 6000 pixels.");
        return;
      }

      setSelectedFile(file);
      setPreview(imageUrl);
      setAssessment(null);
      setSaved(false);
      setSuccess("");
      setError("");
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      setError("The selected file could not be read as an image.");
    };

    image.src = imageUrl;
  };

  const stopCamera = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      cameraStreamRef.current = null;
    }

    setCameraActive(false);
    setCameraLoading(false);
  };

  const startCamera = async () => {
    setError("");
    setSuccess("");
    setAssessment(null);
    setSaved(false);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        "Your browser does not support camera access. Please use the photo upload option."
      );
      return;
    }

    setCameraLoading(true);
    setInputMode("camera");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      cameraStreamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      let message = "Unable to access your camera.";

      if (
        err.name === "NotAllowedError" ||
        err.name === "PermissionDeniedError"
      ) {
        message =
          "Camera permission was denied. Please allow camera access in your browser settings.";
      } else if (
        err.name === "NotFoundError" ||
        err.name === "DevicesNotFoundError"
      ) {
        message =
          "No camera was found on your device. Please use the photo upload option.";
      } else if (err.name === "NotReadableError") {
        message =
          "Your camera may already be in use by another application.";
      }

      setError(message);
      setInputMode(null);
    } finally {
      setCameraLoading(false);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth || !video.videoHeight) {
      setError("The camera is not ready. Please try again.");
      return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setError("Unable to capture the image. Please try again.");
      return;
    }

    // Mirror the image to match the front-camera preview.
    context.translate(canvas.width, 0);
    context.scale(-1, 1);

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError("Unable to process the captured image.");
          return;
        }

        const file = new File(
          [blob],
          `dermasense-scan-${Date.now()}.jpg`,
          { type: "image/jpeg" }
        );

        stopCamera();

        setInputMode("camera");
        processImageFile(file);
      },
      "image/jpeg",
      0.92
    );
  };

  const handleFileSelection = (event) => {
    const file = event.target.files?.[0];

    stopCamera();

    setInputMode("upload");
    setError("");
    setSuccess("");
    setAssessment(null);
    setSaved(false);

    if (!file) return;

    processImageFile(file);

    // Allow selecting the same image again.
    event.target.value = "";
  };

  const removeImage = () => {
    setSelectedFile(null);
    setPreview(null);
    setAssessment(null);
    setError("");
    setSuccess("");
    setSaved(false);
  };

  const resetAssessment = () => {
    stopCamera();

    setSelectedFile(null);
    setPreview(null);
    setAssessment(null);

    setConcerns([]);
    setAffectedRegions([]);
    setNotes("");

    setInputMode(null);
    setError("");
    setSuccess("");
    setSaved(false);
  };

  const handleConcernChange = (concern) => {
    setConcerns((previous) =>
      previous.includes(concern)
        ? previous.filter((item) => item !== concern)
        : [...previous, concern]
    );

    setSaved(false);
  };

  const handleRegionChange = (region) => {
    setAffectedRegions((previous) => {
      if (region === "full_face") {
        return previous.includes("full_face") ? [] : ["full_face"];
      }

      const withoutFullFace = previous.filter(
        (item) => item !== "full_face"
      );

      return withoutFullFace.includes(region)
        ? withoutFullFace.filter((item) => item !== region)
        : [...withoutFullFace, region];
    });

    setSaved(false);
  };

  const handlePrediction = async () => {
    if (!selectedFile) {
      setError("Please capture or select a facial image first.");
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
            assessment_method: "ai",
            affected_regions: affectedRegions,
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
          --assessment-purple: #7042A0;
          --assessment-purple-dark: #58317F;
          --assessment-purple-light: #EEE5F8;
          --assessment-purple-soft: #F7F2FC;
          --assessment-border: #E3D5F0;
          --assessment-text: #30213D;
          --assessment-muted: #766A82;

          min-height: 100vh;
          box-sizing: border-box;
          padding: 20px 24px;
          background: #F3ECFA;
          color: var(--assessment-text);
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
          gap: 7px;
          margin-bottom: 14px;
          padding: 7px 11px;
          border: 1px solid var(--assessment-border);
          border-radius: 8px;
          background: #FFFFFF;
          color: var(--assessment-purple);
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .assessment-back:hover {
          background: var(--assessment-purple-light);
          color: var(--assessment-purple-dark);
        }

        .assessment-heading {
          margin-bottom: 18px;
        }

        .assessment-heading h1 {
          margin: 0 0 5px;
          font-size: 28px;
          font-weight: 800;
          letter-spacing: -0.5px;
          color: var(--assessment-purple-dark);
        }

        .assessment-heading p {
          margin: 0;
          color: var(--assessment-muted);
          font-size: 14px;
          line-height: 1.5;
        }

        .assessment-card {
          padding: 20px 24px;
          margin-bottom: 14px;
          background: #FFFFFF;
          border: 1px solid var(--assessment-border);
          border-radius: 14px;
          box-shadow: 0 3px 12px rgba(91, 52, 126, 0.04);
        }

        .assessment-card h2 {
          margin: 0 0 6px;
          font-size: 18px;
          font-weight: 750;
          color: var(--assessment-purple-dark);
        }

        .assessment-muted {
          margin-top: 5px;
          margin-bottom: 5px;
          color: var(--assessment-muted);
          font-size: 13px;
          line-height: 1.5;
        }

        .method-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          margin-top: 16px;
        }

        .method-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 180px;
          padding: 20px;
          border: 1px solid var(--assessment-border);
          border-radius: 12px;
          background: var(--assessment-purple-soft);
          text-align: center;
          transition: border-color 0.2s, background 0.2s;
        }

        .method-card:hover {
          border-color: var(--assessment-purple);
          background: #F1E8FA;
        }

        .method-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 52px;
          margin-bottom: 12px;
          border-radius: 14px;
          background: var(--assessment-purple-light);
          color: var(--assessment-purple);
        }

        .method-card strong {
          color: var(--assessment-purple-dark);
          font-size: 15px;
        }

        .method-card p {
          max-width: 270px;
          margin: 7px 0 12px;
          color: var(--assessment-muted);
          font-size: 12px;
          line-height: 1.5;
        }

        .method-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 9px 15px;
          border: none;
          border-radius: 8px;
          background: var(--assessment-purple);
          color: #FFFFFF;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .method-button:hover {
          background: var(--assessment-purple-dark);
        }

        .method-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .camera-container {
          position: relative;
          width: 100%;
          max-width: 560px;
          margin: 16px auto 0;
          overflow: hidden;
          border-radius: 14px;
          background: #1D1723;
        }

        .camera-video {
          display: block;
          width: 100%;
          max-height: 470px;
          object-fit: cover;
          transform: scaleX(-1);
        }

        .camera-guide {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }

        .face-guide {
          width: min(55%, 235px);
          height: min(72%, 335px);
          border: 3px solid rgba(255,255,255,0.9);
          border-radius: 48% 48% 44% 44%;
          box-shadow: 0 0 0 999px rgba(15, 10, 20, 0.22);
        }

        .camera-guide-text {
          position: absolute;
          bottom: 18px;
          padding: 8px 13px;
          border-radius: 20px;
          background: rgba(32, 20, 43, 0.78);
          color: #FFFFFF;
          font-size: 12px;
          text-align: center;
        }

        .camera-instructions {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          max-width: 560px;
          margin: 12px auto;
          color: var(--assessment-muted);
          font-size: 12px;
          line-height: 1.5;
        }

        .camera-actions {
          display: flex;
          justify-content: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 14px;
        }

        .camera-capture-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 22px;
          border: none;
          border-radius: 9px;
          background: var(--assessment-purple);
          color: #FFFFFF;
          font-size: 14px;
          font-weight: 750;
          cursor: pointer;
        }

        .camera-capture-button:hover {
          background: var(--assessment-purple-dark);
        }

        .camera-cancel-button {
          padding: 11px 18px;
          border: 1px solid var(--assessment-border);
          border-radius: 9px;
          background: #FFFFFF;
          color: var(--assessment-purple-dark);
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .upload-area {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 155px;
          padding: 16px;
          margin-top: 12px;
          border: 2px dashed #CDB6E3;
          border-radius: 12px;
          text-align: center;
          background: var(--assessment-purple-soft);
          transition: border-color 0.2s, background 0.2s;
        }

        .upload-area:hover {
          border-color: var(--assessment-purple);
          background: #F1E8FA;
        }

        .upload-icon {
          color: var(--assessment-purple);
          margin-bottom: 7px;
        }

        .upload-area strong {
          color: var(--assessment-purple-dark);
          font-size: 14px;
        }

        .upload-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 10px;
          padding: 9px 17px;
          border: none;
          border-radius: 8px;
          background: var(--assessment-purple);
          color: #FFFFFF;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .upload-button:hover {
          background: var(--assessment-purple-dark);
        }

        .assessment-file-input {
          display: none;
        }

        .image-preview {
          position: relative;
          max-width: 360px;
          margin: 12px auto 0;
          padding: 9px;
          border: 1px solid var(--assessment-border);
          border-radius: 12px;
          background: var(--assessment-purple-soft);
        }

        .image-preview img {
          display: block;
          width: 100%;
          max-height: 300px;
          object-fit: contain;
          border-radius: 9px;
          background: #F1EAF8;
        }

        .remove-image {
          position: absolute;
          top: 15px;
          right: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 31px;
          height: 31px;
          border: 1px solid var(--assessment-border);
          border-radius: 50%;
          background: #FFFFFF;
          color: var(--assessment-purple-dark);
          cursor: pointer;
        }

        .remove-image:hover {
          background: var(--assessment-purple-light);
        }

        .assessment-primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          margin-top: 14px;
          padding: 11px;
          border: none;
          border-radius: 9px;
          background: var(--assessment-purple);
          color: #FFFFFF;
          font-size: 14px;
          font-weight: 750;
          cursor: pointer;
          transition: background 0.2s;
        }

        .assessment-primary-button:hover:not(:disabled) {
          background: var(--assessment-purple-dark);
        }

        .assessment-primary-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .assessment-result {
          margin-top: 14px;
          padding: 17px;
          border: 1px solid var(--assessment-border);
          border-radius: 12px;
          background: var(--assessment-purple-soft);
        }

        .result-type {
          margin: 7px 0;
          color: var(--assessment-purple-dark);
          font-size: 25px;
          font-weight: 800;
        }

        .probability-row {
          margin-top: 12px;
        }

        .probability-label {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 5px;
          font-size: 13px;
          color: var(--assessment-text);
        }

        .probability-label strong {
          color: var(--assessment-purple-dark);
        }

        .probability-track {
          height: 8px;
          overflow: hidden;
          border-radius: 20px;
          background: #E6D9F1;
        }

        .probability-fill {
          height: 100%;
          border-radius: 20px;
          background: var(--assessment-purple);
          transition: width 0.4s ease;
        }

        .concerns-grid,
        .regions-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin-top: 12px;
        }

        .concern-option,
        .region-option {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px;
          border: 1px solid var(--assessment-border);
          border-radius: 8px;
          background: #FFFFFF;
          color: var(--assessment-text);
          font-size: 13px;
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
        }

        .concern-option:hover,
        .region-option:hover {
          border-color: var(--assessment-purple);
          background: var(--assessment-purple-soft);
        }

        .concern-option input,
        .region-option input {
          width: 15px;
          height: 15px;
          accent-color: var(--assessment-purple);
          cursor: pointer;
        }

        .assessment-notes {
          width: 100%;
          min-height: 75px;
          box-sizing: border-box;
          padding: 10px;
          margin-top: 10px;
          border: 1px solid var(--assessment-border);
          border-radius: 8px;
          background: #FFFFFF;
          color: var(--assessment-text);
          font: inherit;
          font-size: 13px;
          resize: vertical;
          outline: none;
        }

        .assessment-notes:focus {
          border-color: var(--assessment-purple);
          box-shadow: 0 0 0 3px rgba(112, 66, 160, 0.12);
        }

        .assessment-notes::placeholder {
          color: #A195AC;
        }

        .assessment-message {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 10px;
          margin: 12px 0;
          border-radius: 8px;
          font-size: 13px;
          line-height: 1.5;
        }

        .assessment-error {
          border: 1px solid #F0CACA;
          background: #FFF1F1;
          color: #A52D36;
        }

        .assessment-success {
          border: 1px solid #C9E6D1;
          background: #EFF8F1;
          color: #246B3A;
        }

        .assessment-disclaimer {
          margin-top: 12px;
          margin-bottom: 0;
          color: var(--assessment-muted);
          font-size: 11px;
          line-height: 1.5;
        }

        .assessment-security {
          display: flex;
          align-items: flex-start;
          gap: 7px;
          margin-top: 12px;
          color: var(--assessment-muted);
          font-size: 11px;
          line-height: 1.5;
        }

        @media (max-width: 600px) {
          .assessment-page {
            padding: 16px 12px;
          }

          .assessment-card {
            padding: 16px;
            margin-bottom: 12px;
          }

          .assessment-heading h1 {
            font-size: 25px;
          }

          .concerns-grid,
          .regions-grid,
          .method-grid {
            grid-template-columns: 1fr;
          }

          .upload-area {
            min-height: 145px;
          }

          .camera-video {
            min-height: 300px;
            object-fit: cover;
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
            Let's understand your skin. Choose how you would
            like to provide your facial image.
          </p>
        </header>

        {!preview && !cameraActive && (
          <section className="assessment-card">
            <h2>Choose your assessment method</h2>

            <p className="assessment-muted">
              You can scan your face using your camera or upload
              an existing photo.
            </p>

            <div className="method-grid">
              <div className="method-card">
                <div className="method-icon">
                  <ScanFace size={29} />
                </div>

                <strong>Live Face Scan</strong>

                <p>
                  Activate your camera and position your face
                  within the on-screen guide.
                </p>

                <button
                  className="method-button"
                  onClick={startCamera}
                  disabled={cameraLoading}
                >
                  {cameraLoading ? (
                    <>
                      <LoaderCircle size={17} />
                      Opening Camera...
                    </>
                  ) : (
                    <>
                      <Camera size={17} />
                      Start Live Face Scan
                    </>
                  )}
                </button>
              </div>

              <div className="method-card">
                <div className="method-icon">
                  <ImagePlus size={29} />
                </div>

                <strong>Upload a Photo</strong>

                <p>
                  Choose a clear, front-facing image from
                  your device.
                </p>

                <label
                  htmlFor="skin-image"
                  className="method-button"
                >
                  <Upload size={17} />
                  Choose Photo
                </label>

                <input
                  id="skin-image"
                  className="assessment-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileSelection}
                />
              </div>
            </div>

            <div className="assessment-security">
              <ShieldCheck size={16} />
              <span>
                Your camera is accessed only after you select
                Live Face Scan and grant permission.
              </span>
            </div>
          </section>
        )}

        {cameraActive && (
          <section className="assessment-card">
            <h2>Live Face Scan</h2>

            <p className="assessment-muted">
              Position your face inside the guide. Look directly
              at the camera and use even lighting.
            </p>

            <div className="camera-container">
              <video
                ref={videoRef}
                className="camera-video"
                autoPlay
                muted
                playsInline
              />

              <div className="camera-guide">
                <div className="face-guide" />

                <div className="camera-guide-text">
                  Position your face inside the oval
                </div>
              </div>
            </div>

            <div className="camera-instructions">
              <Sun size={17} />
              <span>
                Face a light source, remove anything covering
                your face and keep your head straight. Avoid
                strong shadows and beauty filters.
              </span>
            </div>

            <div className="camera-actions">
              <button
                className="camera-capture-button"
                onClick={capturePhoto}
              >
                <Camera size={18} />
                Capture Photo
              </button>

              <button
                className="camera-cancel-button"
                onClick={() => {
                  stopCamera();
                  setInputMode(null);
                }}
              >
                Cancel
              </button>
            </div>
          </section>
        )}

        {preview && selectedFile && (
          <section className="assessment-card">
            <h2>
              {inputMode === "camera"
                ? "Captured Facial Image"
                : "Selected Facial Image"}
            </h2>

            <p className="assessment-muted">
              Review your image before sending it to the AI model.
            </p>

            <div className="image-preview">
              <img
                src={preview}
                alt="Facial image selected for skin assessment"
              />

              <button
                className="remove-image"
                onClick={removeImage}
                aria-label="Remove selected image"
                title="Remove image"
              >
                <X size={18} />
              </button>

              <p className="assessment-muted">
                {selectedFile.name}
              </p>
            </div>

            <div className="camera-actions">
              <button
                className="camera-cancel-button"
                onClick={resetAssessment}
              >
                <RotateCcw size={16} />
                Start Over
              </button>

              <button
                className="camera-cancel-button"
                onClick={() => {
                  removeImage();
                  startCamera();
                }}
              >
                <Camera size={16} />
                Scan Again
              </button>

              <label
                htmlFor="replace-skin-image"
                className="camera-cancel-button"
              >
                <Upload size={16} />
                Choose Another Photo
              </label>

              <input
                id="replace-skin-image"
                className="assessment-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileSelection}
              />
            </div>

            <button
              className="assessment-primary-button"
              onClick={handlePrediction}
              disabled={!selectedFile || loading}
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} />
                  Analysing Image...
                </>
              ) : (
                <>
                  <ScanFace size={18} />
                  Analyse My Skin
                </>
              )}
            </button>
          </section>
        )}

        {error && (
          <div className="assessment-message assessment-error">
            <AlertCircle size={18} />
            <span>{error}</span>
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
                size={26}
                color="#7042A0"
              />

              <div className="result-type">
                {formatSkinType(assessment.predicted_skin_type)}
              </div>

              <p className="assessment-muted">
                Model prediction probabilities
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
              alongside this assessment. These are your own
              observations, not AI detections.
            </p>

            <div className="concerns-grid">
              {SKIN_CONCERNS.map((concern) => (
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
          </section>
        )}

        {assessment && (
          <section className="assessment-card">
            <h2>Affected Facial Areas</h2>

            <p className="assessment-muted">
              Select the areas where you experience skin concerns.
              The facial regions are recorded from your selections,
              not automatically detected by the AI model.
            </p>

            <div className="regions-grid">
              {FACIAL_REGIONS.map((region) => (
                <label
                  className="region-option"
                  key={region.value}
                >
                  <input
                    type="checkbox"
                    checked={affectedRegions.includes(region.value)}
                    onChange={() => handleRegionChange(region.value)}
                  />
                  {region.label}
                </label>
              ))}
            </div>

            <p className="assessment-disclaimer">
              Selecting Full face clears the individual areas.
              You can select individual areas instead.
            </p>
          </section>
        )}

        {assessment && (
          <section className="assessment-card">
            <h2>Additional Notes</h2>

            <p className="assessment-muted">
              Add anything else you would like to remember
              about this assessment.
            </p>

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
                  <LoaderCircle size={18} />
                  Saving Assessment...
                </>
              ) : saved ? (
                <>
                  <CheckCircle2 size={18} />
                  Assessment Saved
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Assessment
                </>
              )}
            </button>
          </section>
        )}

        {success && (
          <div className="assessment-message assessment-success">
            <CheckCircle2 size={18} />
            <span>{success}</span>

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
