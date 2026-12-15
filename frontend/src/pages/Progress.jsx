
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

const CHECKIN_STORAGE_KEY = "derma-concern-checkins";

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString();
}

function getProbabilityValue(probabilities, skinType) {
  if (!probabilities || typeof probabilities !== "object") {
    return null;
  }

  const value = probabilities[skinType];

  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }

  return Math.max(0, Math.min(100, value <= 1 ? value * 100 : value));
}

function normalizeConcerns(concerns) {
  if (!Array.isArray(concerns)) return [];

  return concerns
    .filter((concern) => typeof concern === "string")
    .map((concern) => concern.trim())
    .filter(Boolean);
}

function getCheckinKey(concern) {
  return concern.trim().toLowerCase();
}

function getSeverityLabel(value) {
  if (value <= 1) return "Very mild";
  if (value === 2) return "Mild";
  if (value === 3) return "Moderate";
  if (value === 4) return "High";
  return "Very high";
}

function Progress() {
  const { token } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [expandedAssessment, setExpandedAssessment] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);

  const [selectedConcern, setSelectedConcern] = useState(null);
  const [severityDraft, setSeverityDraft] = useState(3);
  const [checkins, setCheckins] = useState({});
  const [checkinMessage, setCheckinMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProgress() {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest(
          "/api/v1/progress/history",
          {},
          token
        );

        if (!isMounted) return;

        const assessments = Array.isArray(response?.history)
          ? response.history
          : [];

        const sortedAssessments = [...assessments].sort(
          (a, b) =>
            new Date(b.assessment_date).getTime() -
            new Date(a.assessment_date).getTime()
        );

        setHistory(sortedAssessments);
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load your skin progress.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    if (token) {
      loadProgress();
    } else {
      setError("Please log in to view your skin progress.");
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [token]);

  useEffect(() => {
    try {
      const savedCheckins = localStorage.getItem(CHECKIN_STORAGE_KEY);

      if (savedCheckins) {
        const parsed = JSON.parse(savedCheckins);

        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          setCheckins(parsed);
        }
      }
    } catch {
      setCheckins({});
    }
  }, []);

  const latestAssessment = history[0] || null;
  const firstAssessment = history[history.length - 1] || null;

  const skinTypeChanged =
    firstAssessment &&
    latestAssessment &&
    firstAssessment.predicted_skin_type !==
      latestAssessment.predicted_skin_type;

  const skinTypes = ["normal", "dry", "oily", "combination"];

  const skinTypeColors = {
    normal: "#7C3AED",
    dry: "#C084FC",
    oily: "#8B5CF6",
    combination: "#A855F7",
  };

  const getSkinTypeColor = (skinType) => {
    return (
      skinTypeColors[String(skinType || "").toLowerCase()] || "#7C3AED"
    );
  };

  const concernRecords = history.flatMap((assessment) =>
    normalizeConcerns(assessment.concerns).map((concern) => ({
      concern,
      date: assessment.assessment_date,
      assessmentId: assessment.assessment_id,
    }))
  );

  const concernStats = Object.values(
    concernRecords.reduce((result, record) => {
      const key = getCheckinKey(record.concern);

      if (!result[key]) {
        result[key] = {
          name: record.concern,
          count: 0,
          dates: [],
        };
      }

      result[key].count += 1;
      result[key].dates.push(record.date);

      return result;
    }, {})
  ).sort((a, b) => b.count - a.count);

  const firstConcerns = normalizeConcerns(firstAssessment?.concerns);
  const latestConcerns = normalizeConcerns(latestAssessment?.concerns);

  const timelineHistory = [...history].reverse();

  const filteredTimeline = selectedConcern
    ? timelineHistory.filter((assessment) =>
        normalizeConcerns(assessment.concerns).some(
          (concern) => getCheckinKey(concern) === selectedConcern
        )
      )
    : timelineHistory;

  function handleConcernSelect(concern) {
    const key = getCheckinKey(concern);

    if (selectedConcern === key) {
      setSelectedConcern(null);
      setCheckinMessage("");
      return;
    }

    setSelectedConcern(key);
    setSeverityDraft(checkins[key]?.severity || 3);
    setCheckinMessage("");
  }

  function saveSeverityCheckin() {
    if (!selectedConcern) return;

    const newCheckin = {
      severity: Number(severityDraft),
      date: new Date().toISOString(),
    };

    const updatedCheckins = {
      ...checkins,
      [selectedConcern]: newCheckin,
    };

    setCheckins(updatedCheckins);
    setCheckinMessage("Your severity check-in has been saved.");

    try {
      localStorage.setItem(
        CHECKIN_STORAGE_KEY,
        JSON.stringify(updatedCheckins)
      );
    } catch {
      setCheckinMessage(
        "Unable to save locally. Check your browser storage settings."
      );
    }
  }

  const styles = {
    page: {
      minHeight: "100vh",
      backgroundColor: "#FAF7FF",
      color: "#342044",
      fontFamily: "'DM Sans', sans-serif",
      padding: "35px 20px 65px",
    },
    container: {
      maxWidth: "1080px",
      margin: "0 auto",
    },
    backLink: {
      display: "inline-block",
      color: "#7C3AED",
      textDecoration: "none",
      fontWeight: 700,
      marginBottom: "25px",
    },
    heading: {
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      fontSize: "clamp(28px, 4vw, 36px)",
      fontWeight: 800,
      letterSpacing: "-1.2px",
      margin: "0 0 10px",
    },
    subtitle: {
      color: "#75647F",
      marginBottom: "25px",
      lineHeight: 1.7,
      fontSize: "14px",
    },
    card: {
      backgroundColor: "#FFFFFF",
      border: "1px solid #E9D5FF",
      borderRadius: "19px",
      padding: "25px",
      marginBottom: "22px",
      boxShadow: "0 5px 22px rgba(124, 58, 237, 0.055)",
    },
    sectionHeading: {
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      fontSize: "21px",
      fontWeight: 800,
      margin: "0 0 9px",
      color: "#342044",
    },
    label: {
      color: "#75647F",
      fontSize: "12px",
      fontWeight: 700,
      marginBottom: "9px",
    },
    value: {
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      fontSize: "26px",
      fontWeight: 800,
      textTransform: "capitalize",
      margin: 0,
      color: "#342044",
    },
    smallText: {
      color: "#75647F",
      fontSize: "12px",
      marginTop: "8px",
      lineHeight: 1.6,
    },
    button: {
      display: "inline-block",
      backgroundColor: "#7C3AED",
      color: "#FFFFFF",
      textDecoration: "none",
      padding: "12px 20px",
      borderRadius: "11px",
      fontWeight: 700,
      border: "none",
      cursor: "pointer",
      fontFamily: "'DM Sans', sans-serif",
    },
  };

  if (loading) {
    return (
      <main style={styles.page}>
        <div style={styles.container}>
          <p>Loading your skin progress...</p>
        </div>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

        * {
          box-sizing: border-box;
        }

        .progress-card {
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
        }

        .progress-card:hover {
          border-color: #C084FC !important;
          box-shadow: 0 12px 30px rgba(124, 58, 237, 0.10) !important;
        }

        .timeline-node {
          width: 17px;
          height: 17px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #7C3AED;
          border: 4px solid #FFFFFF;
          box-shadow: 0 0 0 3px #D8B4FE;
          position: relative;
          z-index: 2;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .timeline-node.latest {
          animation: latestPulse 2s infinite;
          box-shadow: 0 0 0 4px #7C3AED, 0 0 0 9px rgba(192, 132, 252, 0.25);
        }

        .timeline-node:hover {
          transform: scale(1.2);
        }

        @keyframes latestPulse {
          0%, 100% {
            box-shadow: 0 0 0 4px #7C3AED, 0 0 0 8px rgba(192, 132, 252, 0.25);
          }
          50% {
            box-shadow: 0 0 0 4px #7C3AED, 0 0 0 13px rgba(192, 132, 252, 0.10);
          }
        }

        .timeline-select {
          width: 100%;
          text-align: left;
          border: 1px solid transparent;
          background: transparent;
          border-radius: 13px;
          padding: 13px;
          cursor: pointer;
          display: flex;
          gap: 16px;
          align-items: flex-start;
          color: #342044;
          font-family: 'DM Sans', sans-serif;
          transition: background 0.2s ease, border-color 0.2s ease;
        }

        .timeline-select:hover,
        .timeline-select.active {
          background: #FAF7FF;
          border-color: #E9D5FF;
        }

        .timeline-line {
          width: 3px;
          background: #C084FC;
          position: absolute;
          left: 20px;
          top: 31px;
          bottom: -13px;
          border-radius: 10px;
          opacity: 0.85;
        }

        .recent-badge {
          display: inline-flex;
          align-items: center;
          background: #F3E8FF;
          color: #7C3AED;
          font-size: 10px;
          font-weight: 800;
          padding: 6px 10px;
          border-radius: 30px;
          letter-spacing: 0.6px;
          margin-top: 8px;
        }

        .inline-summary {
          background: #FAF7FF;
          border: 1px solid #E9D5FF;
          border-radius: 14px;
          padding: 17px;
          margin: 8px 0 18px 45px;
          animation: summaryAppear 0.2s ease;
        }

        @keyframes summaryAppear {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .summary-metric {
          background: #FFFFFF;
          border: 1px solid #E9D5FF;
          border-radius: 11px;
          padding: 12px;
        }

        .concern-tag {
          width: 100%;
          text-align: left;
          background: #FFFFFF;
          border: 1px solid #E9D5FF;
          border-radius: 15px;
          padding: 17px;
          cursor: pointer;
          color: #342044;
          font-family: 'DM Sans', sans-serif;
          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .concern-tag:hover {
          transform: translateY(-3px);
          border-color: #C084FC;
          box-shadow: 0 9px 20px rgba(124, 58, 237, 0.09);
        }

        .concern-tag.active {
          border: 2px solid #7C3AED;
          background: #FAF7FF;
          box-shadow: 0 5px 16px rgba(124, 58, 237, 0.09);
        }

        .concern-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #F3E8FF;
          color: #7C3AED;
          border-radius: 30px;
          padding: 9px 13px;
          font-size: 12px;
          font-weight: 800;
        }

        .stat-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #F3E8FF;
          border: 1px solid #E9D5FF;
          color: #7C3AED;
          padding: 11px 15px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 700;
        }

        .severity-range {
          width: 100%;
          accent-color: #7C3AED;
          cursor: pointer;
        }

        .severity-number {
          width: 37px;
          height: 37px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #F3E8FF;
          color: #7C3AED;
          font-weight: 800;
          border: 1px solid #E9D5FF;
        }

        .purple-action {
          background: #7C3AED;
          color: white;
          border: none;
          border-radius: 10px;
          padding: 11px 16px;
          font-family: 'DM Sans', sans-serif;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.2s ease;
        }

        .purple-action:hover {
          background: #6D28D9;
          transform: translateY(-2px);
        }

        .secondary-action {
          background: #F3E8FF;
          color: #7C3AED;
          border: 1px solid #E9D5FF;
          border-radius: 10px;
          padding: 10px 14px;
          font-family: 'DM Sans', sans-serif;
          font-weight: 700;
          cursor: pointer;
        }

        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(35, 20, 48, 0.48);
          z-index: 1000;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .report-modal {
          width: 100%;
          max-width: 560px;
          max-height: 85vh;
          overflow-y: auto;
          background: #FFFFFF;
          border: 1px solid #E9D5FF;
          border-radius: 20px;
          padding: 25px;
          box-shadow: 0 20px 65px rgba(35, 20, 48, 0.2);
        }

        .modal-close {
          border: none;
          background: #F3E8FF;
          color: #7C3AED;
          width: 35px;
          height: 35px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 20px;
          font-weight: 700;
        }

        @media (max-width: 600px) {
          .progress-card {
            padding: 19px !important;
          }

          .inline-summary {
            margin-left: 25px;
          }

          .timeline-select {
            padding: 10px 5px;
          }
        }
      `}</style>

      <div style={styles.container}>
        <Link to="/dashboard" style={styles.backLink}>
          ← Back to Dashboard
        </Link>

        <h1 style={styles.heading}>Your Skin Progress</h1>

        <p style={styles.subtitle}>
          Explore your assessment journey, review recorded concerns, and
          keep track of your personal skin observations.
        </p>

        {error && (
          <div
            className="progress-card"
            style={{
              ...styles.card,
              color: "#A33D50",
              borderColor: "#E8BFC8",
            }}
          >
            {error}
          </div>
        )}

        {!error && history.length === 0 && (
          <section className="progress-card" style={styles.card}>
            <h2 style={styles.sectionHeading}>Your journey starts here</h2>
            <p style={styles.subtitle}>
              Complete and save a skin assessment to begin tracking your
              skin history.
            </p>

            <Link to="/assessment" style={styles.button}>
              Start Skin Assessment
            </Link>
          </section>
        )}

        {history.length > 0 && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                gap: "16px",
                marginBottom: "22px",
              }}
            >
              <section className="progress-card" style={styles.card}>
                <p style={styles.label}>TOTAL ASSESSMENTS</p>
                <p style={styles.value}>{history.length}</p>
                <p style={styles.smallText}>Saved skin assessments</p>
              </section>

              <section className="progress-card" style={styles.card}>
                <p style={styles.label}>LATEST SKIN TYPE</p>
                <p style={styles.value}>
                  {latestAssessment.predicted_skin_type}
                </p>
                <p style={styles.smallText}>
                  {formatDate(latestAssessment.assessment_date)}
                </p>
              </section>

              <section className="progress-card" style={styles.card}>
                <p style={styles.label}>FIRST RECORDED SKIN TYPE</p>
                <p style={styles.value}>
                  {firstAssessment.predicted_skin_type}
                </p>
                <p style={styles.smallText}>
                  {formatDate(firstAssessment.assessment_date)}
                </p>
              </section>
            </div>

            <section className="progress-card" style={styles.card}>
              <h2 style={styles.sectionHeading}>Skin Type Comparison</h2>

              <p style={styles.subtitle}>
                A comparison of your first and most recent saved skin-type
                predictions.
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "15px",
                }}
              >
                <div>
                  <p style={styles.label}>FIRST ASSESSMENT</p>
                  <p
                    style={{
                      ...styles.value,
                      color: getSkinTypeColor(
                        firstAssessment.predicted_skin_type
                      ),
                    }}
                  >
                    {firstAssessment.predicted_skin_type}
                  </p>
                  <p style={styles.smallText}>
                    {formatDate(firstAssessment.assessment_date)}
                  </p>
                </div>

                <div>
                  <p style={styles.label}>LATEST ASSESSMENT</p>
                  <p
                    style={{
                      ...styles.value,
                      color: getSkinTypeColor(
                        latestAssessment.predicted_skin_type
                      ),
                    }}
                  >
                    {latestAssessment.predicted_skin_type}
                  </p>
                  <p style={styles.smallText}>
                    {formatDate(latestAssessment.assessment_date)}
                  </p>
                </div>
              </div>

              <div
                style={{
                  marginTop: "22px",
                  padding: "17px",
                  backgroundColor: "#F3E8FF",
                  borderRadius: "12px",
                  lineHeight: 1.6,
                }}
              >
                <strong>
                  {history.length === 1
                    ? "Your tracking journey has started."
                    : skinTypeChanged
                    ? "Your predicted skin type has changed."
                    : "Your predicted skin type remains the same."}
                </strong>

                <p style={styles.smallText}>
                  {history.length === 1
                    ? "Save another assessment to begin comparing results."
                    : skinTypeChanged
                    ? `Your first prediction was ${firstAssessment.predicted_skin_type}, while your latest prediction is ${latestAssessment.predicted_skin_type}.`
                    : `Both your first and latest predictions are ${latestAssessment.predicted_skin_type}.`}
                </p>
              </div>

              <p style={styles.smallText}>
                These results represent AI predictions and do not establish
                a clinical diagnosis or prove that your skin condition has
                improved or worsened.
              </p>
            </section>

            <section className="progress-card" style={styles.card}>
              <h2 style={styles.sectionHeading}>
                Prediction Confidence History
              </h2>

              <p style={styles.subtitle}>
                Model probability scores for each saved assessment. These
                scores indicate the model's confidence in its predictions,
                not clinical accuracy.
              </p>

              {history.some(
                (assessment) =>
                  assessment.probabilities &&
                  typeof assessment.probabilities === "object"
              ) ? (
                <div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "14px",
                      marginBottom: "22px",
                    }}
                  >
                    {skinTypes.map((type) => (
                      <div
                        key={type}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          fontSize: "12px",
                          color: "#75647F",
                          textTransform: "capitalize",
                        }}
                      >
                        <span
                          style={{
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            backgroundColor: getSkinTypeColor(type),
                          }}
                        />
                        {type}
                      </div>
                    ))}
                  </div>

                  {history.map((assessment, index) => {
                    const probabilities = assessment.probabilities;

                    const hasProbabilities =
                      probabilities &&
                      typeof probabilities === "object" &&
                      skinTypes.some(
                        (type) =>
                          getProbabilityValue(probabilities, type) !== null
                      );

                    return (
                      <div
                        key={assessment.assessment_id || index}
                        style={{
                          padding: "18px 0",
                          borderBottom:
                            index !== history.length - 1
                              ? "1px solid #E9D5FF"
                              : "none",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "8px",
                            marginBottom: "13px",
                          }}
                        >
                          <strong style={{ textTransform: "capitalize" }}>
                            {assessment.predicted_skin_type} prediction
                          </strong>

                          <span style={styles.smallText}>
                            {formatDate(assessment.assessment_date)}
                          </span>
                        </div>

                        {hasProbabilities ? (
                          <div style={{ display: "grid", gap: "13px" }}>
                            {skinTypes.map((type) => {
                              const percentage = getProbabilityValue(
                                probabilities,
                                type
                              );

                              if (percentage === null) return null;

                              return (
                                <div key={type}>
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      fontSize: "13px",
                                      marginBottom: "6px",
                                      textTransform: "capitalize",
                                    }}
                                  >
                                    <span>{type}</span>
                                    <strong>{percentage.toFixed(1)}%</strong>
                                  </div>

                                  <div
                                    style={{
                                      height: "9px",
                                      backgroundColor: "#F3E8FF",
                                      borderRadius: "20px",
                                      overflow: "hidden",
                                    }}
                                  >
                                    <div
                                      style={{
                                        height: "100%",
                                        width: `${percentage}%`,
                                        backgroundColor:
                                          getSkinTypeColor(type),
                                        borderRadius: "20px",
                                        transition: "width 0.3s ease",
                                      }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p style={styles.smallText}>
                            Probability data is not available for this
                            assessment.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p style={styles.smallText}>
                  Probability data is not available in your saved
                  assessments yet.
                </p>
              )}
            </section>

            {/* VISUAL ASSESSMENT TIMELINE */}
            <section className="progress-card" style={styles.card}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <div>
                  <h2 style={styles.sectionHeading}>Assessment Timeline</h2>
                  <p style={styles.subtitle}>
                    Your visual journey through saved skin assessments.
                    Select any scan to explore its details.
                  </p>
                </div>

                {selectedConcern && (
                  <button
                    className="secondary-action"
                    onClick={() => setSelectedConcern(null)}
                  >
                    Clear concern filter ×
                  </button>
                )}
              </div>

              {selectedConcern && (
                <div
                  style={{
                    background: "#F3E8FF",
                    padding: "12px 15px",
                    borderRadius: "11px",
                    marginBottom: "18px",
                    color: "#7C3AED",
                    fontSize: "13px",
                    fontWeight: 700,
                  }}
                >
                  Showing assessments containing:{" "}
                  {concernStats.find(
                    (item) => getCheckinKey(item.name) === selectedConcern
                  )?.name || selectedConcern}
                </div>
              )}

              {filteredTimeline.length > 0 ? (
                <div style={{ position: "relative" }}>
                  {filteredTimeline.map((assessment, index) => {
                    const isLatest =
                      assessment.assessment_id ===
                        latestAssessment.assessment_id ||
                      (!assessment.assessment_id &&
                        assessment === latestAssessment);

                    const isExpanded =
                      expandedAssessment ===
                      (assessment.assessment_id || index);

                    const confidence = getProbabilityValue(
                      assessment.probabilities,
                      String(assessment.predicted_skin_type || "").toLowerCase()
                    );

                    const notes =
                      typeof assessment.notes === "string"
                        ? assessment.notes.trim()
                        : "";

                    const concerns = normalizeConcerns(assessment.concerns);

                    return (
                      <div
                        key={assessment.assessment_id || index}
                        style={{
                          position: "relative",
                          paddingBottom:
                            index !== filteredTimeline.length - 1
                              ? "15px"
                              : "0",
                        }}
                      >
                        {index !== filteredTimeline.length - 1 && (
                          <div className="timeline-line" />
                        )}

                        <button
                          className={`timeline-select ${
                            isExpanded ? "active" : ""
                          }`}
                          onClick={() =>
                            setExpandedAssessment(
                              isExpanded
                                ? null
                                : assessment.assessment_id || index
                            )
                          }
                          aria-expanded={isExpanded}
                        >
                          <div
                            className={`timeline-node ${
                              isLatest ? "latest" : ""
                            }`}
                            style={{
                              marginTop: "4px",
                              background: getSkinTypeColor(
                                assessment.predicted_skin_type
                              ),
                            }}
                          />

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                gap: "10px",
                                flexWrap: "wrap",
                              }}
                            >
                              <strong
                                style={{
                                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                                  fontSize: "15px",
                                  textTransform: "capitalize",
                                }}
                              >
                                {assessment.predicted_skin_type} Skin
                              </strong>

                              <span
                                style={{
                                  color: "#75647F",
                                  fontSize: "12px",
                                }}
                              >
                                {formatDate(assessment.assessment_date)}
                              </span>
                            </div>

                            {isLatest && (
                              <span className="recent-badge">
                                ✦ MOST RECENT
                              </span>
                            )}

                            <p
                              style={{
                                ...styles.smallText,
                                marginBottom: 0,
                              }}
                            >
                              {assessment.assessment_method === "manual"
                                ? "Manual assessment"
                                : "AI-assisted assessment"}
                              {" · "}
                              {concerns.length}{" "}
                              {concerns.length === 1 ? "concern" : "concerns"}{" "}
                              recorded
                            </p>
                          </div>

                          <span
                            style={{
                              color: "#7C3AED",
                              fontSize: "19px",
                              fontWeight: 700,
                            }}
                          >
                            {isExpanded ? "−" : "+"}
                          </span>
                        </button>

                        {isExpanded && (
                          <div className="inline-summary">
                            <p
                              style={{
                                ...styles.label,
                                color: "#7C3AED",
                              }}
                            >
                              ASSESSMENT SUMMARY
                            </p>

                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns:
                                  "repeat(auto-fit, minmax(130px, 1fr))",
                                gap: "10px",
                                marginBottom: "14px",
                              }}
                            >
                              <div className="summary-metric">
                                <p style={styles.label}>PREDICTED SKIN TYPE</p>
                                <strong
                                  style={{
                                    textTransform: "capitalize",
                                    color: getSkinTypeColor(
                                      assessment.predicted_skin_type
                                    ),
                                  }}
                                >
                                  {assessment.predicted_skin_type}
                                </strong>
                              </div>

                              <div className="summary-metric">
                                <p style={styles.label}>MODEL CONFIDENCE</p>
                                <strong style={{ color: "#7C3AED" }}>
                                  {confidence !== null
                                    ? `${confidence.toFixed(1)}%`
                                    : "Not available"}
                                </strong>
                              </div>

                              <div className="summary-metric">
                                <p style={styles.label}>ASSESSMENT METHOD</p>
                                <strong style={{ fontSize: "13px" }}>
                                  {assessment.assessment_method === "manual"
                                    ? "Manual"
                                    : "AI-assisted"}
                                </strong>
                              </div>
                            </div>

                            <p style={styles.label}>RECORDED SKIN CONCERNS</p>
                            {concerns.length > 0 ? (
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: "7px",
                                  marginBottom: "14px",
                                }}
                              >
                                {concerns.map((concern) => (
                                  <span
                                    key={concern}
                                    className="concern-pill"
                                  >
                                    {concern}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p style={styles.smallText}>
                                No concerns were recorded.
                              </p>
                            )}

                            <p style={styles.label}>ASSESSMENT NOTES</p>
                            <p
                              style={{
                                fontSize: "13px",
                                lineHeight: 1.7,
                                color: "#5F5069",
                                whiteSpace: "pre-wrap",
                              }}
                            >
                              {notes || "No additional notes were recorded."}
                            </p>

                            <button
                              className="purple-action"
                              onClick={() => setSelectedReport(assessment)}
                              style={{ marginTop: "8px" }}
                            >
                              View Full Report →
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  style={{
                    background: "#FAF7FF",
                    borderRadius: "12px",
                    padding: "20px",
                    textAlign: "center",
                  }}
                >
                  <p style={{ fontWeight: 700, margin: 0 }}>
                    No matching assessments
                  </p>
                  <p style={styles.smallText}>
                    This concern does not appear in the available timeline.
                  </p>
                  <button
                    className="secondary-action"
                    onClick={() => setSelectedConcern(null)}
                  >
                    Show all assessments
                  </button>
                </div>
              )}
            </section>

            {/* SKIN CONCERN TRACKING */}
            <section className="progress-card" style={styles.card}>
              <h2 style={styles.sectionHeading}>Skin Concern Tracking</h2>

              <p style={styles.subtitle}>
                Explore the concerns recorded in your assessments and add
                personal severity check-ins over time.
              </p>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginBottom: "22px",
                }}
              >
                <span className="stat-pill">
                  <span>✦</span>
                  {concernStats.length} Recorded{" "}
                  {concernStats.length === 1 ? "Concern" : "Concerns"}
                </span>

                <span className="stat-pill">
                  <span>▤</span>
                  {concernRecords.length} Concern Records
                </span>
              </div>

              {concernStats.length > 0 ? (
                <>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "10px",
                      alignItems: "center",
                      marginBottom: "15px",
                    }}
                  >
                    <h3
                      style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontSize: "16px",
                        margin: 0,
                      }}
                    >
                      Your recorded concerns
                    </h3>

                    <span style={styles.smallText}>
                      Select a card to filter your timeline
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(210px, 1fr))",
                      gap: "13px",
                    }}
                  >
                    {concernStats.map((item) => {
                      const key = getCheckinKey(item.name);
                      const isActive = selectedConcern === key;
                      const latestCheckin = checkins[key];

                      return (
                        <button
                          key={key}
                          className={`concern-tag ${
                            isActive ? "active" : ""
                          }`}
                          onClick={() => handleConcernSelect(item.name)}
                          aria-pressed={isActive}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "8px",
                              marginBottom: "14px",
                            }}
                          >
                            <span
                              style={{
                                color: "#7C3AED",
                                fontSize: "20px",
                              }}
                            >
                              ✦
                            </span>

                            <span className="concern-pill">
                              {isActive ? "Selected" : "Recorded"}
                            </span>
                          </div>

                          <strong
                            style={{
                              fontFamily: "'Plus Jakarta Sans', sans-serif",
                              fontSize: "16px",
                              textTransform: "capitalize",
                            }}
                          >
                            {item.name}
                          </strong>

                          <p style={styles.smallText}>
                            Recorded in {item.count}{" "}
                            {item.count === 1 ? "assessment" : "assessments"}
                          </p>

                          {latestCheckin && (
                            <div
                              style={{
                                background: "#F3E8FF",
                                borderRadius: "9px",
                                padding: "9px",
                                marginTop: "12px",
                              }}
                            >
                              <p
                                style={{
                                  margin: 0,
                                  color: "#7C3AED",
                                  fontSize: "12px",
                                  fontWeight: 700,
                                }}
                              >
                                Latest check-in: {latestCheckin.severity}/5
                              </p>
                              <p
                                style={{
                                  ...styles.smallText,
                                  marginBottom: 0,
                                }}
                              >
                                {formatDate(latestCheckin.date)}
                              </p>
                            </div>
                          )}

                          <p
                            style={{
                              color: "#7C3AED",
                              fontSize: "12px",
                              fontWeight: 700,
                              marginBottom: 0,
                              marginTop: "13px",
                            }}
                          >
                            {isActive ? "Selected ✓" : "Explore concern →"}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {selectedConcern && (
                    <div
                      style={{
                        marginTop: "22px",
                        background: "#FAF7FF",
                        border: "1px solid #E9D5FF",
                        borderRadius: "15px",
                        padding: "20px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "10px",
                        }}
                      >
                        <div>
                          <p style={styles.label}>PERSONAL SEVERITY CHECK-IN</p>
                          <h3
                            style={{
                              fontFamily: "'Plus Jakarta Sans', sans-serif",
                              fontSize: "19px",
                              textTransform: "capitalize",
                              margin: 0,
                              color: "#7C3AED",
                            }}
                          >
                            {concernStats.find(
                              (item) =>
                                getCheckinKey(item.name) === selectedConcern
                            )?.name}
                          </h3>
                        </div>

                        <button
                          className="secondary-action"
                          onClick={() => {
                            setSelectedConcern(null);
                            setCheckinMessage("");
                          }}
                        >
                          Close ×
                        </button>
                      </div>

                      <p style={styles.smallText}>
                        How noticeable is this concern to you today? Choose
                        a number from 1 (very mild) to 5 (very high).
                      </p>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "12px",
                          margin: "20px 0 10px",
                        }}
                      >
                        <span style={styles.smallText}>Very mild</span>
                        <div className="severity-number">
                          {severityDraft}
                        </div>
                        <span style={styles.smallText}>Very high</span>
                      </div>

                      <input
                        className="severity-range"
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={severityDraft}
                        onChange={(event) => {
                          setSeverityDraft(Number(event.target.value));
                          setCheckinMessage("");
                        }}
                        aria-label="Concern severity from 1 to 5"
                      />

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginTop: "9px",
                        }}
                      >
                        {[1, 2, 3, 4, 5].map((number) => (
                          <span
                            key={number}
                            style={{
                              fontSize: "12px",
                              color:
                                severityDraft === number
                                  ? "#7C3AED"
                                  : "#9A8CA3",
                              fontWeight:
                                severityDraft === number ? 800 : 500,
                            }}
                          >
                            {number}
                          </span>
                        ))}
                      </div>

                      <p
                        style={{
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "#7C3AED",
                          marginTop: "14px",
                        }}
                      >
                        {getSeverityLabel(severityDraft)}
                      </p>

                      {checkins[selectedConcern] && (
                        <p style={styles.smallText}>
                          Previous check-in:{" "}
                          {checkins[selectedConcern].severity}/5 on{" "}
                          {formatDateTime(checkins[selectedConcern].date)}
                        </p>
                      )}

                      <button
                        className="purple-action"
                        onClick={saveSeverityCheckin}
                        style={{ marginTop: "10px" }}
                      >
                        Save Severity Check-in
                      </button>

                      {checkinMessage && (
                        <p
                          role="status"
                          style={{
                            color: "#7C3AED",
                            fontSize: "13px",
                            fontWeight: 700,
                            marginTop: "12px",
                          }}
                        >
                          {checkinMessage}
                        </p>
                      )}

                      <p style={styles.smallText}>
                        These are personal observations, not medical
                        measurements. Check-ins are stored in this browser
                        and are not uploaded to your account.
                      </p>
                    </div>
                  )}

                  <div
                    style={{
                      marginTop: "24px",
                      borderTop: "1px solid #E9D5FF",
                      paddingTop: "20px",
                    }}
                  >
                    <h3
                      style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontSize: "16px",
                        margin: "0 0 15px",
                      }}
                    >
                      Concern Frequency
                    </h3>

                    <p style={styles.smallText}>
                      Number of assessments in which each concern was
                      recorded.
                    </p>

                    <div style={{ display: "grid", gap: "17px" }}>
                      {concernStats.map((item) => (
                        <div key={getCheckinKey(item.name)}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: "10px",
                              marginBottom: "7px",
                              textTransform: "capitalize",
                              fontSize: "13px",
                            }}
                          >
                            <strong>{item.name}</strong>
                            <span style={{ color: "#75647F" }}>
                              {item.count}{" "}
                              {item.count === 1
                                ? "assessment"
                                : "assessments"}
                            </span>
                          </div>

                          <div
                            style={{
                              height: "9px",
                              backgroundColor: "#F3E8FF",
                              borderRadius: "20px",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                height: "100%",
                                width: `${
                                  (item.count / history.length) * 100
                                }%`,
                                backgroundColor: "#A855F7",
                                borderRadius: "20px",
                                transition: "width 0.3s ease",
                              }}
                            />
                          </div>

                          <p style={styles.smallText}>
                            Recorded on: {item.dates.map(formatDate).join(", ")}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: "24px",
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(200px, 1fr))",
                      gap: "14px",
                    }}
                  >
                    <div
                      style={{
                        padding: "16px",
                        background: "#FAF7FF",
                        border: "1px solid #E9D5FF",
                        borderRadius: "12px",
                      }}
                    >
                      <p style={styles.label}>FIRST ASSESSMENT</p>
                      {firstConcerns.length > 0 ? (
                        <p
                          style={{
                            ...styles.smallText,
                            textTransform: "capitalize",
                          }}
                        >
                          {firstConcerns.join(", ")}
                        </p>
                      ) : (
                        <p style={styles.smallText}>
                          No concerns recorded.
                        </p>
                      )}
                    </div>

                    <div
                      style={{
                        padding: "16px",
                        background: "#FAF7FF",
                        border: "1px solid #E9D5FF",
                        borderRadius: "12px",
                      }}
                    >
                      <p style={styles.label}>LATEST ASSESSMENT</p>
                      {latestConcerns.length > 0 ? (
                        <p
                          style={{
                            ...styles.smallText,
                            textTransform: "capitalize",
                          }}
                        >
                          {latestConcerns.join(", ")}
                        </p>
                      ) : (
                        <p style={styles.smallText}>
                          No concerns recorded.
                        </p>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div
                  style={{
                    padding: "20px",
                    backgroundColor: "#FAF7FF",
                    border: "1px solid #E9D5FF",
                    borderRadius: "13px",
                  }}
                >
                  <p style={{ margin: 0, fontWeight: 700 }}>
                    No skin concerns recorded yet.
                  </p>
                  <p style={styles.smallText}>
                    Concerns selected and saved during future assessments
                    will appear here.
                  </p>
                </div>
              )}

              <p style={{ ...styles.smallText, marginTop: "22px" }}>
                Concern frequency reflects what was recorded in each
                assessment. An unselected concern is not necessarily
                resolved or improved. Personal severity check-ins do not
                constitute a clinical assessment.
              </p>
            </section>

            {/* COMPLETE ASSESSMENT HISTORY */}
            <section className="progress-card" style={styles.card}>
              <h2 style={styles.sectionHeading}>Assessment History</h2>

              <p style={styles.subtitle}>
                Your saved assessments, starting with the most recent.
              </p>

              <div>
                {history.map((assessment, index) => (
                  <div
                    key={assessment.assessment_id || index}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "15px",
                      padding: "17px 0",
                      borderBottom:
                        index !== history.length - 1
                          ? "1px solid #E9D5FF"
                          : "none",
                    }}
                  >
                    <div
                      style={{
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        backgroundColor: getSkinTypeColor(
                          assessment.predicted_skin_type
                        ),
                        marginTop: "6px",
                        flexShrink: 0,
                      }}
                    />

                    <div style={{ flex: 1 }}>
                      <p
                        style={{
                          fontWeight: 700,
                          textTransform: "capitalize",
                          margin: "0 0 5px",
                        }}
                      >
                        {assessment.predicted_skin_type} Skin
                      </p>

                      <p style={styles.smallText}>
                        {formatDate(assessment.assessment_date)}
                      </p>

                      {normalizeConcerns(assessment.concerns).length > 0 && (
                        <p style={styles.smallText}>
                          Concerns:{" "}
                          {normalizeConcerns(assessment.concerns).join(", ")}
                        </p>
                      )}

                      <button
                        className="secondary-action"
                        style={{ marginTop: "8px" }}
                        onClick={() => setSelectedReport(assessment)}
                      >
                        View Report
                      </button>
                    </div>

                    <span
                      style={{
                        fontSize: "12px",
                        color: "#7C3AED",
                        fontWeight: 700,
                      }}
                    >
                      {index === 0 ? "Latest" : ""}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <Link to="/assessment" style={styles.button}>
              + New Skin Assessment
            </Link>
          </>
        )}
      </div>

      {/* FULL ASSESSMENT REPORT MODAL */}
      {selectedReport && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedReport(null)}
          role="presentation"
        >
          <section
            className="report-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "15px",
                marginBottom: "20px",
              }}
            >
              <div>
                <p style={styles.label}>SAVED ASSESSMENT</p>
                <h2
                  id="report-title"
                  style={{
                    ...styles.sectionHeading,
                    textTransform: "capitalize",
                  }}
                >
                  {selectedReport.predicted_skin_type} Skin
                </h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setSelectedReport(null)}
                aria-label="Close report"
              >
                ×
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                gap: "10px",
                marginBottom: "20px",
              }}
            >
              <div className="summary-metric">
                <p style={styles.label}>DATE</p>
                <strong style={{ fontSize: "13px" }}>
                  {formatDate(selectedReport.assessment_date)}
                </strong>
              </div>

              <div className="summary-metric">
                <p style={styles.label}>METHOD</p>
                <strong style={{ fontSize: "13px" }}>
                  {selectedReport.assessment_method === "manual"
                    ? "Manual"
                    : "AI-assisted"}
                </strong>
              </div>

              <div className="summary-metric">
                <p style={styles.label}>MODEL CONFIDENCE</p>
                <strong style={{ color: "#7C3AED" }}>
                  {getProbabilityValue(
                    selectedReport.probabilities,
                    String(selectedReport.predicted_skin_type || "").toLowerCase()
                  ) !== null
                    ? `${getProbabilityValue(
                        selectedReport.probabilities,
                        String(
                          selectedReport.predicted_skin_type || ""
                        ).toLowerCase()
                      ).toFixed(1)}%`
                    : "Not available"}
                </strong>
              </div>
            </div>

            <div style={{ marginBottom: "19px" }}>
              <p style={styles.label}>RECORDED CONCERNS</p>
              {normalizeConcerns(selectedReport.concerns).length > 0 ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {normalizeConcerns(selectedReport.concerns).map((concern) => (
                    <span key={concern} className="concern-pill">
                      {concern}
                    </span>
                  ))}
                </div>
              ) : (
                <p style={styles.smallText}>No concerns recorded.</p>
              )}
            </div>

            <div style={{ marginBottom: "19px" }}>
              <p style={styles.label}>AFFECTED FACIAL REGIONS</p>
              {Array.isArray(selectedReport.affected_regions) &&
              selectedReport.affected_regions.length > 0 ? (
                <p style={{ fontSize: "14px", lineHeight: 1.7 }}>
                  {selectedReport.affected_regions
                    .map((region) => String(region).replaceAll("_", " "))
                    .join(", ")}
                </p>
              ) : (
                <p style={styles.smallText}>
                  No affected regions recorded.
                </p>
              )}
            </div>

            <div style={{ marginBottom: "20px" }}>
              <p style={styles.label}>ASSESSMENT NOTES</p>
              <p
                style={{
                  fontSize: "14px",
                  color: "#5F5069",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                }}
              >
                {selectedReport.notes || "No additional notes were recorded."}
              </p>
            </div>

            {selectedReport.probabilities &&
              typeof selectedReport.probabilities === "object" &&
              Object.keys(selectedReport.probabilities).length > 0 && (
                <div style={{ marginBottom: "20px" }}>
                  <p style={styles.label}>MODEL PROBABILITY SCORES</p>
                  {skinTypes.map((type) => {
                    const percentage = getProbabilityValue(
                      selectedReport.probabilities,
                      type
                    );

                    if (percentage === null) return null;

                    return (
                      <div key={type} style={{ marginBottom: "12px" }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "13px",
                            marginBottom: "5px",
                            textTransform: "capitalize",
                          }}
                        >
                          <span>{type}</span>
                          <strong>{percentage.toFixed(1)}%</strong>
                        </div>

                        <div
                          style={{
                            height: "8px",
                            background: "#F3E8FF",
                            borderRadius: "20px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${percentage}%`,
                              height: "100%",
                              background: getSkinTypeColor(type),
                              borderRadius: "20px",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            <p style={styles.smallText}>
              Model probabilities are estimates from the AI model, not
              measures of clinical accuracy or a medical diagnosis.
            </p>

            <button
              className="purple-action"
              onClick={() => setSelectedReport(null)}
              style={{ width: "100%", marginTop: "12px" }}
            >
              Close Report
            </button>
          </section>
        </div>
      )}
    </main>
  );
}

export default Progress;
