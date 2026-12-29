
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  ClipboardList,
  Droplets,
  Heart,
  Info,
  Lightbulb,
  MessageSquare,
  ScanFace,
  Settings2,
  Sparkles,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

/* -------------------------------------------------------
   CONFIGURATION
------------------------------------------------------- */

const SKIN_TYPES = {
  normal: {
    label: "Normal",
    description: "Balanced skin with healthy oil and moisture levels.",
    characteristics: [
      "Generally balanced skin",
      "May experience occasional concerns",
      "Benefits from a consistent routine",
    ],
  },
  oily: {
    label: "Oily",
    description: "Skin that may produce more oil throughout the day.",
    characteristics: [
      "May experience increased surface oil",
      "May have visible shine",
      "Benefits from lightweight skincare",
    ],
  },
  dry: {
    label: "Dry",
    description: "Skin that may benefit from additional moisture support.",
    characteristics: [
      "May experience tightness",
      "Benefits from moisture-supporting products",
      "Gentle cleansing is important",
    ],
  },
  combination: {
    label: "Combination",
    description: "Skin with characteristics of more than one skin type.",
    characteristics: [
      "Different areas may have different needs",
      "Some areas may produce more oil",
      "Benefits from a balanced routine",
    ],
  },
};

const REGION_LABELS = [
  { value: "forehead", label: "Forehead" },
  { value: "eye_area", label: "Eye area" },
  { value: "nose", label: "Nose" },
  { value: "left_cheek", label: "Left cheek" },
  { value: "right_cheek", label: "Right cheek" },
  { value: "jawline", label: "Jawline" },
  { value: "chin", label: "Chin" },
  { value: "full_face", label: "Full face" },
];

/* -------------------------------------------------------
   HELPERS
------------------------------------------------------- */

function normalizeList(value) {
  if (Array.isArray(value)) return value;

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [value];
    } catch {
      return value.split(",").map((item) => item.trim()).filter(Boolean);
    }
  }

  return [];
}

function normalizeSkinType(value) {
  return String(value || "")
    .toLowerCase()
    .replaceAll("_", "")
    .replaceAll(" ", "");
}

function formatSkinType(value) {
  const key = normalizeSkinType(value);
  return SKIN_TYPES[key]?.label || "Unavailable";
}

function formatLabel(value) {
  return String(value || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value) {
  if (!value) return "Unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unavailable";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getProbability(probabilities, key) {
  if (!probabilities || typeof probabilities !== "object") return 0;

  const normalizedKey = normalizeSkinType(key);

  const entry = Object.entries(probabilities).find(
    ([name]) => normalizeSkinType(name) === normalizedKey
  );

  if (!entry) return 0;

  const value = Number(entry[1]);

  if (!Number.isFinite(value)) return 0;

  return value <= 1 ? value * 100 : value;
}

function formatPercentage(value) {
  return `${Number(value).toFixed(1)}%`;
}

function getFirstName(user) {
  return (
    user?.full_name?.trim()?.split(/\s+/)[0] ||
    user?.username ||
    "there"
  );
}

/* -------------------------------------------------------
   DECORATIVE HEADER ILLUSTRATION
------------------------------------------------------- */

function HeaderIllustration() {
  return (
    <div className="profile-decoration" aria-hidden="true">
      <div className="decoration-blob decoration-blob-one" />
      <div className="decoration-blob decoration-blob-two" />
      <div className="decoration-blob decoration-blob-three" />

      <svg viewBox="0 0 180 180" className="decoration-face">
        <path
          d="M54 70 C48 26 69 12 94 12 C123 12 143 39 135 77"
          fill="none"
          stroke="#A47BD8"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M54 70 C48 100 61 139 91 148 C121 139 137 104 134 70 C131 38 113 25 91 25 C69 25 54 43 54 70Z"
          fill="none"
          stroke="#8B5BC5"
          strokeWidth="2.5"
        />
        <path
          d="M65 81 Q76 73 85 81 M99 81 Q110 73 120 81"
          fill="none"
          stroke="#8B5BC5"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M92 82 L87 103 Q92 108 97 103"
          fill="none"
          stroke="#8B5BC5"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M78 119 Q92 129 106 119"
          fill="none"
          stroke="#8B5BC5"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M43 62 Q31 83 42 108 M141 62 Q153 83 142 108"
          fill="none"
          stroke="#B18BDC"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M91 3 L95 13 L105 17 L95 21 L91 31 L87 21 L77 17 L87 13Z"
          fill="#9A6BCB"
        />
        <path
          d="M145 30 L148 37 L155 40 L148 43 L145 50 L142 43 L135 40 L142 37Z"
          fill="#B18BDC"
        />
        <circle cx="39" cy="36" r="3" fill="#A47BD8" />
        <circle cx="151" cy="112" r="3" fill="#A47BD8" />
      </svg>
    </div>
  );
}

/* -------------------------------------------------------
   BOTANICAL DECORATIONS
------------------------------------------------------- */

function BotanicalSprig({ className = "" }) {
  return (
    <svg
      className={`botanical-sprig ${className}`}
      viewBox="0 0 120 180"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M57 166 C59 130 48 91 58 45"
        stroke="#B69BD9"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M57 133 C37 126 23 109 19 91 C40 94 54 109 57 133Z"
        fill="#E8DDF7"
        stroke="#B69BD9"
        strokeWidth="1.3"
      />
      <path
        d="M54 110 C70 100 81 83 81 64 C63 70 53 87 54 110Z"
        fill="#F0E7FC"
        stroke="#B69BD9"
        strokeWidth="1.3"
      />
      <path
        d="M56 84 C38 76 30 60 33 43 C49 50 57 65 56 84Z"
        fill="#E8DDF7"
        stroke="#B69BD9"
        strokeWidth="1.3"
      />
      <path
        d="M57 58 C69 48 74 33 69 17 C55 28 52 42 57 58Z"
        fill="#F0E7FC"
        stroke="#B69BD9"
        strokeWidth="1.3"
      />
      <path
        d="M20 91 L56 133 M81 64 L54 110 M33 43 L56 84 M69 17 L57 58"
        stroke="#C6B0E4"
        strokeWidth="1"
      />
      <circle cx="58" cy="32" r="3" fill="#C6B0E4" />
    </svg>
  );
}

/* -------------------------------------------------------
   REUSABLE CARD HEADER
------------------------------------------------------- */

function CardHeading({ icon: Icon, title, subtitle }) {
  return (
    <div className="profile-card-heading">
      <div className="profile-icon">
        <Icon size={19} />
      </div>

      <div className="profile-card-heading-text">
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   CONFIDENCE DONUT
------------------------------------------------------- */

function ConfidenceDonut({ value }) {
  const percentage = Math.max(0, Math.min(100, value || 0));

  return (
    <div
      className="confidence-donut"
      style={{
        background: `conic-gradient(#6D28D9 ${percentage * 3.6}deg, #E9DFFA 0deg)`,
      }}
      aria-label={`${percentage.toFixed(1)} percent model probability`}
    >
      <div className="confidence-donut-inner">
        <strong>{formatPercentage(percentage)}</strong>
        <span>Confidence</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   MAIN COMPONENT
------------------------------------------------------- */

export default function MySkinProfile() {
  const { token, user } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProfile() {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await apiRequest(
        "/api/v1/progress/history",
        {},
        token
      );

      const assessments = Array.isArray(response?.history)
        ? response.history
        : [];

      const sorted = [...assessments].sort(
        (a, b) =>
          new Date(b.assessment_date).getTime() -
          new Date(a.assessment_date).getTime()
      );

      setHistory(sorted);
    } catch (err) {
      setError(
        err?.message || "We couldn't load your skin profile."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, [token]);

  const latest = history[0] || null;

  const profileData = useMemo(() => {
    if (!latest) return null;

    const skinKey = normalizeSkinType(latest.predicted_skin_type);
    const skinDetails = SKIN_TYPES[skinKey];

    const probabilities = latest.probabilities || {};

    const skinTypeConfidence = getProbability(
      probabilities,
      latest.predicted_skin_type
    );

    const predictionBreakdown = [
      "normal",
      "oily",
      "dry",
      "combination",
    ].map((key) => ({
      key,
      label: SKIN_TYPES[key].label,
      value: getProbability(probabilities, key),
    }));

    const regions = normalizeList(latest.affected_regions);
    const concerns = normalizeList(latest.concerns);

    const selectedRegions = REGION_LABELS.filter((region) => {
      if (region.value === "full_face") {
        return regions.includes("full_face");
      }

      if (regions.includes("full_face")) return false;

      return regions.includes(region.value);
    });

    const hasLeftCheek = regions.includes("left_cheek");
    const hasRightCheek = regions.includes("right_cheek");

    const displayedRegions = selectedRegions
      .filter(
        (region) =>
          region.value !== "right_cheek" ||
          !hasLeftCheek
      )
      .map((region) => {
        if (region.value === "left_cheek" && hasRightCheek) {
          return { ...region, label: "Cheeks" };
        }

        return region;
      });

    return {
      skinType: skinDetails?.label || formatSkinType(latest.predicted_skin_type),
      description:
        skinDetails?.description ||
        "Your latest skin type prediction is available.",
      characteristics: skinDetails?.characteristics || [],
      confidence: skinTypeConfidence,
      predictionBreakdown,
      concerns,
      regions,
      displayedRegions,
      date: formatDate(latest.assessment_date),
      method: formatLabel(latest.assessment_method || "AI assessment"),
      id: latest.assessment_id ?? "—",
      notes: latest.notes?.trim() || "No additional notes.",
    };
  }, [latest]);

  const firstName = getFirstName(user);

  /* -------------------------------------------------------
     LOADING STATE
  ------------------------------------------------------- */

  if (loading) {
    return (
      <div className="profile-page">
        <ProfileStyles />
        <div className="profile-state">
          <div className="profile-loader" />
          <p>Preparing your skin profile...</p>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------
     ERROR STATE
  ------------------------------------------------------- */

  if (error) {
    return (
      <div className="profile-page">
        <ProfileStyles />
        <div className="profile-state">
          <div className="profile-state-icon">
            <Info size={25} />
          </div>
          <h2>Unable to load your profile</h2>
          <p>{error}</p>
          <button className="profile-button" onClick={loadProfile}>
            Try again
          </button>
          <Link to="/dashboard" className="profile-back-link">
            <ArrowLeft size={15} /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------
     EMPTY STATE
  ------------------------------------------------------- */

  if (!latest || !profileData) {
    return (
      <div className="profile-page">
        <ProfileStyles />
        <div className="profile-state">
          <div className="profile-state-icon">
            <ScanFace size={27} />
          </div>
          <h2>Your skin profile starts here</h2>
          <p>
            Complete your first skin assessment to see your skin type,
            selected facial regions and skincare insights.
          </p>
          <Link to="/assessment" className="profile-button">
            Start skin assessment
          </Link>
          <Link to="/dashboard" className="profile-back-link">
            <ArrowLeft size={15} /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------
     DASHBOARD
  ------------------------------------------------------- */

  return (
    <div className="profile-page">
      <ProfileStyles />

      <main className="profile-container">

        {/* HEADER */}

        <header className="profile-header">
          <div className="profile-header-left">
            <Link to="/dashboard" className="profile-back-button">
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <div className="profile-title-block">
              <div className="profile-eyebrow">
                <Sparkles size={14} />
                YOUR SKIN SPACE
              </div>

              <h1>My Skin Profile</h1>

              <p>
                Hello, {firstName}. Here's an overview of your skin journey.
              </p>
            </div>
          </div>

          <HeaderIllustration />
        </header>

        {/* SUMMARY ROW */}

        <section className="profile-summary-grid">

          <article className="profile-card skin-type-card">
            <div className="profile-icon large-icon">
              <Droplets size={25} fill="currentColor" />
            </div>

            <div className="skin-type-information">
              <span className="profile-overline">YOUR SKIN TYPE</span>
              <h2>{profileData.skinType}</h2>
              <p>{profileData.description}</p>
            </div>

            <div className="skin-type-divider" />

            <ConfidenceDonut value={profileData.confidence} />
          </article>

          <article className="profile-card latest-card">
            <div className="profile-icon large-icon">
              <CalendarDays size={24} />
            </div>

            <div>
              <span className="profile-overline">LATEST ASSESSMENT</span>
              <h2>{profileData.date}</h2>
              <p>{profileData.method}</p>
            </div>
          </article>

        </section>

        {/* MAIN CONTENT */}

        <section className="profile-main-grid">

          {/* FACIAL MAP */}

          <article className="profile-card facial-card">
            <CardHeading
              icon={ScanFace}
              title="Your Facial Skin Map"
              subtitle="Regions selected during your assessment"
            />

            <div className="facial-map-stage">
              <div className="facial-map-halo" />

              <BotanicalSprig className="botanical-left" />
              <BotanicalSprig className="botanical-right" />

              <div className="facial-map-sparkle sparkle-one">
                <Sparkles size={20} />
              </div>

              <div className="facial-map-sparkle sparkle-two">
                <Sparkles size={16} />
              </div>

              <div className="facial-map-sparkle sparkle-three">
                <Sparkles size={13} />
              </div>

              <img
                src="/images/face-map.png"
                alt="Facial skin map illustration"
                className="facial-map-image"
                onError={(event) => {
                  event.currentTarget.style.opacity = "0";
                  event.currentTarget.nextElementSibling.style.display = "flex";
                }}
              />

              <div className="facial-image-fallback">
                <UserRound size={42} />
                <span>Add your facial illustration</span>
                <small>public/images/face-map.png</small>
              </div>
            </div>

            <div className="region-legend">
              {profileData.displayedRegions.length > 0 ? (
                profileData.displayedRegions.map((region) => (
                  <span className="region-pill" key={region.value}>
                    <span className="region-dot" />
                    {region.label}
                  </span>
                ))
              ) : (
                <span className="profile-empty-label">
                  No facial regions selected
                </span>
              )}
            </div>

            <div className="profile-info-banner">
              <Info size={17} />
              <span>
                These regions were selected by you during your assessment.
              </span>
            </div>
          </article>

          {/* RIGHT COLUMN */}

          <div className="profile-insights-column">

            {/* CONCERNS */}

            <article className="profile-card concern-card">
              <CardHeading
                icon={Heart}
                title="Your Skin Concerns"
                subtitle="Concerns recorded in your latest assessment"
              />

              <div className="concern-pills">
                {profileData.concerns.length > 0 ? (
                  profileData.concerns.map((concern, index) => (
                    <span className="concern-pill" key={`${concern}-${index}`}>
                      {formatLabel(concern)}
                    </span>
                  ))
                ) : (
                  <span className="profile-empty-label">
                    No concerns recorded
                  </span>
                )}
              </div>
            </article>

            {/* CHARACTERISTICS */}

            <article className="profile-card characteristics-card">
              <CardHeading
                icon={Sparkles}
                title="Skin Characteristics"
                subtitle="General guidance for your skin type"
              />

              <div className="characteristics-list">
                {profileData.characteristics.map((item, index) => (
                  <div className="characteristic-item" key={index}>
                    <span className="characteristic-check">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </article>

            {/* PREDICTION BREAKDOWN */}

            <article className="profile-card prediction-card">
              <CardHeading
                icon={BarChart3}
                title="Prediction Breakdown"
                subtitle="Model confidence scores"
              />

              <div className="prediction-list">
                {profileData.predictionBreakdown.map((item) => (
                  <div className="prediction-row" key={item.key}>
                    <span className="prediction-name">{item.label}</span>

                    <div className="prediction-track">
                      <div
                        className={`prediction-fill ${
                          normalizeSkinType(latest.predicted_skin_type) === item.key
                            ? "prediction-active"
                            : ""
                        }`}
                        style={{
                          width: `${Math.min(100, item.value)}%`,
                        }}
                      />
                    </div>

                    <strong>{formatPercentage(item.value)}</strong>
                  </div>
                ))}
              </div>
            </article>

          </div>
        </section>

        {/* BOTTOM ROW */}

        <section className="profile-bottom-grid">

          <article className="profile-card assessment-details-card">
            <CardHeading
              icon={ClipboardList}
              title="Assessment Details"
              subtitle="Information from your latest assessment"
            />

            <div className="assessment-details-grid">

              <div className="assessment-detail">
                <div className="assessment-detail-label">
                  <CalendarDays size={15} />
                  <span>Date</span>
                </div>
                <strong>{profileData.date}</strong>
              </div>

              <div className="assessment-detail">
                <div className="assessment-detail-label">
                  <Settings2 size={15} />
                  <span>Method</span>
                </div>
                <strong>{profileData.method}</strong>
              </div>

              <div className="assessment-detail">
                <div className="assessment-detail-label">
                  <SlidersHorizontal size={15} />
                  <span>ID</span>
                </div>
                <strong>{profileData.id}</strong>
              </div>

              <div className="assessment-detail notes-detail">
                <div className="assessment-detail-label">
                  <MessageSquare size={15} />
                  <span>Notes</span>
                </div>
                <strong>{profileData.notes}</strong>
              </div>

            </div>
          </article>

          <article className="skin-journey-card">
            <div className="journey-icon">
              <Lightbulb size={29} />
              <Sparkles size={13} className="journey-sparkle" />
            </div>

            <div className="journey-content">
              <h3>Your Skin Journey</h3>
              <p>
                Keep checking in to track changes and get personalized
                skincare tips.
              </p>

              <Link to="/progress" className="journey-link">
                View Skin Progress <ArrowRight size={15} />
              </Link>
            </div>
          </article>

        </section>

        <footer className="profile-footer">
          <span>DERMA-SENSE AI</span>
          <span>Your skin journey, one step at a time.</span>
        </footer>

      </main>
    </div>
  );
}

/* -------------------------------------------------------
   STYLES
------------------------------------------------------- */

function ProfileStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

      .profile-page {
        min-height: 100vh;
        padding: 24px 30px;
        background: linear-gradient(120deg, #FAF8FF, #F3ECFF);
        color: #0F0A2E;
        font-family: 'Plus Jakarta Sans', sans-serif;
      }

      .profile-container {
        max-width: 1440px;
        margin: 0 auto;
      }

      .profile-card {
        min-width: 0;
        background: #FFFFFF;
        border: 1px solid #EAE2FA;
        border-radius: 20px;
        padding: 22px 24px;
        box-shadow: 0 5px 18px rgba(74, 43, 120, 0.045);
      }

      /* HEADER */

      .profile-header {
        min-height: 132px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        position: relative;
        overflow: hidden;
        margin-bottom: 18px;
      }

      .profile-header-left {
        display: flex;
        align-items: flex-start;
        gap: 22px;
        position: relative;
        z-index: 2;
      }

      .profile-back-button {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        border: 1px solid #D8C8FA;
        border-radius: 30px;
        background: #F5F0FF;
        color: #6D28D9;
        font-size: 13px;
        font-weight: 700;
        text-decoration: none;
        white-space: nowrap;
        transition: 0.2s ease;
      }

      .profile-back-button:hover {
        background: #EDE4FF;
        border-color: #B99AE8;
        transform: translateY(-1px);
      }

      .profile-title-block {
        padding-top: 1px;
      }

      .profile-eyebrow {
        display: flex;
        align-items: center;
        gap: 7px;
        color: #7C3AED;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1.3px;
        margin-bottom: 7px;
      }

      .profile-header h1 {
        margin: 0;
        font-size: 33px;
        font-weight: 800;
        letter-spacing: -1.2px;
        line-height: 1.2;
      }

      .profile-header p {
        margin: 7px 0 0;
        color: #5A527A;
        font-size: 13px;
        line-height: 1.5;
      }

      .profile-decoration {
        width: 270px;
        height: 145px;
        position: absolute;
        right: 0;
        top: -5px;
        overflow: hidden;
        pointer-events: none;
      }

      .decoration-blob {
        position: absolute;
        border-radius: 50%;
        background: #EDE4FF;
      }

      .decoration-blob-one {
        width: 190px;
        height: 160px;
        right: -5px;
        top: -68px;
      }

      .decoration-blob-two {
        width: 145px;
        height: 120px;
        right: 95px;
        top: 60px;
        background: #F0E8FF;
      }

      .decoration-blob-three {
        width: 85px;
        height: 85px;
        right: 170px;
        top: 3px;
        background: rgba(230, 216, 250, 0.5);
      }

      .decoration-face {
        width: 125px;
        height: 125px;
        position: absolute;
        right: 38px;
        top: 7px;
      }

      /* ICONS AND CARD HEADINGS */

      .profile-card-heading {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 17px;
      }

      .profile-icon {
        width: 42px;
        height: 42px;
        flex-shrink: 0;
        display: flex;
        justify-content: center;
        align-items: center;
        background: #F1EBFE;
        color: #6D28D9;
        border-radius: 12px;
      }

      .large-icon {
        width: 52px;
        height: 52px;
        border-radius: 14px;
      }

      .profile-card-heading h3 {
        margin: 0;
        color: #0F0A2E;
        font-size: 16px;
        font-weight: 800;
        line-height: 1.35;
      }

      .profile-card-heading p {
        margin: 4px 0 0;
        color: #77708D;
        font-size: 13px;
        line-height: 1.45;
      }

      /* SUMMARY ROW */

      .profile-summary-grid {
        display: grid;
        grid-template-columns: 2.1fr 1fr;
        gap: 16px;
        margin-bottom: 16px;
      }

      .skin-type-card {
        display: flex;
        align-items: center;
        gap: 18px;
        min-height: 132px;
      }

      .skin-type-information {
        flex: 1;
        min-width: 0;
      }

      .profile-overline {
        display: block;
        color: #77708D;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.9px;
      }

      .skin-type-information h2,
      .latest-card h2 {
        margin: 5px 0;
        color: #6D28D9;
        font-size: 29px;
        font-weight: 800;
        line-height: 1.2;
      }

      .skin-type-information p,
      .latest-card p {
        margin: 0;
        color: #5A527A;
        font-size: 13px;
        line-height: 1.5;
      }

      .skin-type-divider {
        height: 76px;
        border-left: 1px solid #EAE2FA;
      }

      .confidence-donut {
        width: 88px;
        height: 88px;
        flex-shrink: 0;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .confidence-donut-inner {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        background: white;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
      }

      .confidence-donut-inner strong {
        color: #6D28D9;
        font-size: 16px;
        font-weight: 800;
      }

      .confidence-donut-inner span {
        color: #77708D;
        font-size: 10px;
        margin-top: 3px;
      }

      .latest-card {
        display: flex;
        align-items: center;
        gap: 16px;
        min-height: 132px;
      }

      .latest-card h2 {
        font-size: 22px;
        white-space: nowrap;
      }

      /* MAIN GRID */

      .profile-main-grid {
        display: grid;
        grid-template-columns: 1.38fr 1fr;
        gap: 16px;
        align-items: stretch;
        margin-bottom: 16px;
      }

      .facial-card {
        display: flex;
        flex-direction: column;
      }

      /* FACIAL IMAGE */

      .facial-map-stage {
        min-height: 360px;
        display: flex;
        justify-content: center;
        align-items: center;
        position: relative;
        overflow: hidden;
        background: #FCFAFF;
        border: 1px solid #F2ECFC;
        border-radius: 16px;
      }

      .facial-map-halo {
        position: absolute;
        width: 310px;
        height: 310px;
        border-radius: 50%;
        background: radial-gradient(
          circle,
          #EDE4FF 0%,
          #F6F1FF 65%,
          transparent 100%
        );
      }

      .facial-map-image {
        display: block;
        position: relative;
        z-index: 2;
        width: 100%;
        max-width: 340px;
        height: 340px;
        object-fit: contain;
        object-position: center;
      }

      .facial-image-fallback {
        display: none;
        position: absolute;
        z-index: 2;
        flex-direction: column;
        align-items: center;
        gap: 9px;
        color: #8B5BC5;
        font-size: 13px;
        text-align: center;
      }

      .facial-image-fallback small {
        color: #958BA8;
        font-size: 11px;
      }

      .botanical-sprig {
        position: absolute;
        z-index: 1;
        width: 105px;
        height: 160px;
        opacity: 0.58;
        pointer-events: none;
      }

      .botanical-left {
        left: 3%;
        bottom: 8px;
        transform: rotate(-13deg);
      }

      .botanical-right {
        right: 3%;
        bottom: 8px;
        transform: scaleX(-1) rotate(-13deg);
      }

      .facial-map-sparkle {
        position: absolute;
        z-index: 3;
        color: #A783D5;
        pointer-events: none;
      }

      .sparkle-one {
        top: 40px;
        left: 16%;
      }

      .sparkle-two {
        right: 15%;
        top: 75px;
      }

      .sparkle-three {
        bottom: 42px;
        left: 21%;
      }

      /* REGION LEGEND */

      .region-legend {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        padding: 15px 0;
        min-height: 65px;
      }

      .region-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 12px;
        background: #F3EDFF;
        color: #58318B;
        border-radius: 25px;
        font-size: 12px;
        font-weight: 700;
        transition: 0.2s ease;
      }

      .region-pill:hover,
      .concern-pill:hover {
        background: #E8DAFC;
      }

      .region-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #7C3AED;
        flex-shrink: 0;
      }

      .profile-info-banner {
        display: flex;
        align-items: center;
        gap: 9px;
        background: #EFE8FE;
        border-radius: 10px;
        padding: 12px 14px;
        color: #67429B;
        font-size: 12px;
        line-height: 1.5;
        margin-top: auto;
      }

      .profile-info-banner svg {
        flex-shrink: 0;
      }

      /* RIGHT STACKED CARDS */

      .profile-insights-column {
        display: flex;
        flex-direction: column;
        gap: 14px;
        min-width: 0;
      }

      .concern-card,
      .characteristics-card,
      .prediction-card {
        flex: 1;
      }

      .concern-card .profile-card-heading,
      .characteristics-card .profile-card-heading,
      .prediction-card .profile-card-heading {
        margin-bottom: 14px;
      }

      .concern-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .concern-pill {
        display: inline-flex;
        padding: 8px 12px;
        background: #F1EBFE;
        color: #6D28D9;
        border-radius: 25px;
        font-size: 12px;
        font-weight: 700;
        transition: background 0.2s ease;
      }

      .profile-empty-label {
        color: #8C829E;
        font-size: 12px;
      }

      .characteristics-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .characteristic-item {
        display: flex;
        align-items: center;
        gap: 10px;
        color: #5A527A;
        font-size: 12px;
        line-height: 1.45;
      }

      .characteristic-check {
        width: 19px;
        height: 19px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #6D28D9;
        color: #FFFFFF;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .characteristic-check svg {
        color: #FFFFFF;
      }

      /* PREDICTION BREAKDOWN */

      .prediction-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .prediction-row {
        display: grid;
        grid-template-columns: 85px 1fr 48px;
        gap: 10px;
        align-items: center;
      }

      .prediction-name {
        color: #5A527A;
        font-size: 12px;
        font-weight: 600;
      }

      .prediction-track {
        height: 10px;
        border-radius: 20px;
        background: #E9DFFA;
        overflow: hidden;
      }

      .prediction-fill {
        height: 100%;
        background: #B99AE8;
        border-radius: 20px;
        min-width: 2px;
        transition: width 0.4s ease;
      }

      .prediction-active {
        background: #6D28D9;
      }

      .prediction-row strong {
        color: #6D28D9;
        font-size: 12px;
        text-align: right;
      }

      /* BOTTOM ROW */

      .profile-bottom-grid {
        display: grid;
        grid-template-columns: 2.1fr 1fr;
        gap: 16px;
        margin-bottom: 15px;
      }

      .assessment-details-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }

      .assessment-detail {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 9px;
        padding: 3px 14px;
        border-right: 1px solid #EAE2FA;
        min-width: 0;
        color: #21183C;
      }

      .assessment-detail:first-child {
        padding-left: 0;
      }

      .assessment-detail:last-child {
        border-right: none;
        padding-right: 0;
      }

      .assessment-detail-label {
        display: flex;
        align-items: center;
        gap: 7px;
        color: #77708D;
      }

      .assessment-detail-label svg {
        color: #7C3AED;
        flex-shrink: 0;
      }

      .assessment-detail-label span {
        color: #77708D;
        font-size: 12px;
        font-weight: 600;
      }

      .assessment-detail strong {
        color: #21183C;
        font-size: 13px;
        font-weight: 800;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      .skin-journey-card {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 22px 24px;
        border-radius: 20px;
        background: #EADDFD;
        border: 1px solid #E0D0F8;
      }

      .journey-icon {
        width: 49px;
        height: 49px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6D28D9;
        flex-shrink: 0;
        position: relative;
      }

      .journey-sparkle {
        position: absolute;
        right: -2px;
        top: 0;
      }

      .journey-content h3 {
        color: #51258C;
        font-size: 16px;
        font-weight: 800;
        margin: 0 0 7px;
      }

      .journey-content p {
        color: #665283;
        font-size: 13px;
        line-height: 1.55;
        margin: 0 0 11px;
      }

      .journey-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: #6D28D9;
        font-size: 12px;
        font-weight: 800;
        text-decoration: none;
        transition: gap 0.2s ease;
      }

      .journey-link:hover {
        gap: 9px;
        color: #4C1D95;
      }

      /* FOOTER */

      .profile-footer {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        padding: 3px;
        color: #9388A7;
        font-size: 11px;
      }

      .profile-footer span:first-child {
        color: #8054B3;
        font-weight: 800;
        letter-spacing: 1px;
      }

      /* LOADING AND EMPTY STATES */

      .profile-state {
        min-height: 75vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 25px;
      }

      .profile-state h2 {
        font-size: 22px;
        margin: 12px 0 7px;
      }

      .profile-state p {
        color: #77708D;
        font-size: 13px;
        max-width: 400px;
        line-height: 1.6;
      }

      .profile-state-icon {
        width: 58px;
        height: 58px;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 16px;
        color: #6D28D9;
        background: #EDE4FF;
      }

      .profile-loader {
        width: 34px;
        height: 34px;
        border: 3px solid #E9DFFA;
        border-top-color: #6D28D9;
        border-radius: 50%;
        animation: profile-spin 0.8s linear infinite;
      }

      @keyframes profile-spin {
        to { transform: rotate(360deg); }
      }

      .profile-button {
        display: inline-flex;
        padding: 11px 19px;
        background: #6D28D9;
        color: white;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 700;
        text-decoration: none;
        border: none;
        cursor: pointer;
        transition: background 0.2s ease, transform 0.2s ease;
      }

      .profile-button:hover {
        background: #4C1D95;
        transform: translateY(-1px);
      }

      .profile-back-link {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        margin-top: 14px;
        color: #6D28D9;
        font-size: 13px;
        text-decoration: none;
      }

      /* RESPONSIVE */

      @media (max-width: 1050px) {
        .profile-decoration {
          opacity: 0.6;
        }

        .profile-main-grid {
          grid-template-columns: 1.1fr 1fr;
        }

        .profile-summary-grid,
        .profile-bottom-grid {
          grid-template-columns: 1.5fr 1fr;
        }

        .assessment-details-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          row-gap: 18px;
        }

        .assessment-detail:nth-child(2) {
          border-right: none;
        }

        .assessment-detail:nth-child(3) {
          padding-left: 0;
        }
      }

      @media (max-width: 760px) {
        .profile-page {
          padding: 16px;
        }

        .profile-header {
          min-height: 125px;
        }

        .profile-header-left {
          flex-direction: column;
          gap: 12px;
        }

        .profile-decoration {
          right: -65px;
          opacity: 0.35;
        }

        .profile-summary-grid,
        .profile-main-grid,
        .profile-bottom-grid {
          grid-template-columns: 1fr;
        }

        .profile-insights-column {
          display: grid;
          grid-template-columns: 1fr 1fr;
        }

        .prediction-card {
          grid-column: 1 / -1;
        }

        .facial-map-stage {
          min-height: 340px;
        }

        .profile-card {
          padding: 20px;
        }
      }

      @media (max-width: 500px) {
        .profile-page {
          padding: 12px;
        }

        .profile-header {
          min-height: 120px;
        }

        .profile-header h1 {
          font-size: 27px;
        }

        .profile-header p {
          max-width: 260px;
          line-height: 1.5;
        }

        .profile-eyebrow {
          font-size: 10px;
        }

        .profile-back-button {
          font-size: 12px;
        }

        .profile-insights-column {
          display: flex;
        }

        .skin-type-card {
          gap: 11px;
          padding: 16px;
        }

        .skin-type-information h2 {
          font-size: 23px;
        }

        .skin-type-information p {
          line-height: 1.5;
        }

        .skin-type-divider {
          height: 60px;
        }

        .confidence-donut {
          width: 72px;
          height: 72px;
        }

        .confidence-donut-inner {
          width: 59px;
          height: 59px;
        }

        .confidence-donut-inner strong {
          font-size: 13px;
        }

        .confidence-donut-inner span {
          font-size: 9px;
        }

        .latest-card {
          padding: 18px;
        }

        .latest-card h2 {
          font-size: 20px;
          white-space: normal;
        }

        .facial-map-stage {
          min-height: 300px;
        }

        .facial-map-image {
          max-width: 290px;
          height: 290px;
        }

        .facial-map-halo {
          width: 260px;
          height: 260px;
        }

        .botanical-sprig {
          width: 70px;
          height: 120px;
          opacity: 0.4;
        }

        .region-pill,
        .concern-pill {
          font-size: 11px;
          padding: 7px 10px;
        }

        .assessment-details-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          row-gap: 18px;
        }

        .assessment-detail {
          padding: 5px 10px;
        }

        .assessment-detail:nth-child(odd) {
          padding-left: 0;
          border-right: 1px solid #EAE2FA;
        }

        .assessment-detail:nth-child(even) {
          border-right: none;
        }

        .assessment-detail strong {
          font-size: 12px;
        }

        .skin-journey-card {
          padding: 18px;
        }

        .profile-footer {
          flex-direction: column;
          gap: 5px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .profile-loader {
          animation-duration: 2s;
        }

        *,
        *::before,
        *::after {
          scroll-behavior: auto !important;
          transition-duration: 0.01ms !important;
        }
      }
    `}</style>
  );
}
