import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Activity,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Droplets,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Settings,
  ShoppingBag,
  Sparkles,
  Sun,
  UserRound,
  X,
  RefreshCw,
  ArrowUpRight,
  Lightbulb,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

const routineSteps = [
  { id: "cleanser", label: "Cleanser", description: "Gently cleanse your face" },
  { id: "serum", label: "Serum", description: "Apply your preferred serum" },
  { id: "moisturizer", label: "Moisturizer", description: "Keep your skin hydrated" },
  { id: "spf", label: "Sunscreen", description: "Finish with SPF protection" },
];

const skinTips = {
  normal: [
    {
      title: "Keep your skin balanced",
      text: "Maintain a gentle cleansing routine, moisturize regularly and use broad-spectrum SPF 30 or higher during the day.",
    },
    {
      title: "Consistency is your best skincare habit",
      text: "A simple routine with gentle cleansing, moisturizer and daily sun protection can help maintain your skin's balance.",
    },
    {
      title: "Protect your skin every morning",
      text: "Apply sunscreen as the final step of your morning skincare routine and reapply as directed on the product label.",
    },
  ],
  dry: [
    {
      title: "Give your skin extra hydration",
      text: "Choose a gentle cleanser and a moisturizer containing ingredients such as glycerin or ceramides.",
    },
    {
      title: "Be gentle with dry skin",
      text: "Avoid harsh cleansing and very hot water. Apply moisturizer while your skin is slightly damp.",
    },
  ],
  oily: [
    {
      title: "Keep your routine balanced",
      text: "Use a gentle cleanser and a lightweight, non-comedogenic moisturizer. Avoid over-cleansing.",
    },
    {
      title: "Don't skip moisturizer",
      text: "Oily skin still needs hydration. Look for lightweight, non-comedogenic products that suit your skin.",
    },
  ],
  combination: [
    {
      title: "Care for different facial areas",
      text: "Use gentle products and adjust the amount of moisturizer depending on how different areas of your face feel.",
    },
    {
      title: "Keep your routine gentle",
      text: "Avoid over-treating oily areas while neglecting drier areas. A balanced routine can help support your skin.",
    },
  ],
};

function Dashboard() {
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();

  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("derma-theme") === "dark"
  );

  const [routinePeriod, setRoutinePeriod] = useState("morning");

  const [routineChecks, setRoutineChecks] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("derma-routine-checks") || "{}"
      );
    } catch {
      return {};
    }
  });

  const [selectedCard, setSelectedCard] = useState(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [tipDismissed, setTipDismissed] = useState(false);

  useEffect(() => {
    localStorage.setItem("derma-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(
      "derma-routine-checks",
      JSON.stringify(routineChecks)
    );
  }, [routineChecks]);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const [summaryData, historyData] = await Promise.all([
          apiRequest(
            "/api/v1/progress/summary",
            { method: "GET" },
            token
          ),
          apiRequest(
            "/api/v1/progress/history",
            { method: "GET" },
            token
          ),
        ]);

        if (active) {
          setSummary(summaryData);
          setHistory(historyData.history || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message ||
              "Unable to load your skin progress at the moment."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (token) {
      loadDashboard();
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const latestAssessment = history[0] || null;

  const totalAssessments =
    summary?.total_assessments ?? history.length;

  const latestSkinType =
    latestAssessment?.predicted_skin_type ||
    summary?.latest_prediction ||
    "Not assessed";

  const latestDate = latestAssessment?.assessment_date
    ? new Date(latestAssessment.assessment_date).toLocaleDateString(
        undefined,
        {
          day: "numeric",
          month: "short",
          year: "numeric",
        }
      )
    : "No assessment yet";

  const normalizedSkinType = String(latestSkinType).toLowerCase();

  const currentTips =
    skinTips[normalizedSkinType] || skinTips.normal;

  const currentTip =
    currentTips[tipIndex % currentTips.length];

  const periodChecks =
    routineChecks[routinePeriod] || {};

  const completedSteps = routineSteps.filter(
    (step) => periodChecks[step.id]
  ).length;

  const routineProgress = Math.round(
    (completedSteps / routineSteps.length) * 100
  );

  const toggleRoutineStep = (stepId) => {
    setRoutineChecks((current) => ({
      ...current,
      [routinePeriod]: {
        ...(current[routinePeriod] || {}),
        [stepId]: !(current[routinePeriod] || {})[stepId],
      },
    }));
  };

  const resetRoutine = () => {
    setRoutineChecks((current) => ({
      ...current,
      [routinePeriod]: {},
    }));
  };

  const navigationItems = [
    {
      label: "Overview",
      icon: LayoutDashboard,
      active: true,
    },
    {
      label: "Skin Assessment",
      icon: Camera,
      path: "/assessment",
    },
    {
      label: "My Skin Profile",
      icon: UserRound,
      path: "/skin-profile",
    },
    {
      label: "Recommendations",
      icon: ShoppingBag,
      path: "/recommendations",
    },
    {
      label: "My Routine",
      icon: CalendarDays,
      path: "/routine",
    },
    {
      label: "Skin Progress",
      icon: Activity,
      path: "/progress",
    },
    {
      label: "AI Assistant",
      icon: MessageCircle,
      path: "/assistant",
    },
  ];

  const featureCards = [
    {
      title: "Skin Assessment",
      description:
        "Upload a facial image or record your known skin type.",
      icon: Camera,
      path: "/assessment",
      action: "Start assessment",
      number: "01",
    },
    {
      title: "Product Recommendations",
      description:
        "Explore skincare suggestions based on your skin type and concerns.",
      icon: ShoppingBag,
      path: "/recommendations",
      action: "Explore products",
      number: "02",
    },
    {
      title: "Skincare Assistant",
      description:
        "Ask questions and explore skincare information with the AI assistant.",
      icon: MessageCircle,
      path: "/assistant",
      action: "Ask a question",
      number: "03",
    },
    {
      title: "Skin Progress",
      description:
        "Review your saved assessments and monitor your skin journey.",
      icon: Activity,
      path: "/progress",
      action: "View progress",
      number: "04",
    },
  ];

  const closeSidebar = () => setSidebarOpen(false);

  const firstName = user?.full_name?.split(" ")[0] || "there";

  return (
    <main className={`dashboard-page ${darkMode ? "dark-mode" : ""}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

        .dashboard-page {
          --dash-bg: #FAF7FF;
          --dash-sidebar: #F3E8FF;
          --dash-surface: #FFFFFF;
          --dash-primary: #7C3AED;
          --dash-primary-hover: #6D28D9;
          --dash-primary-soft: #F3E8FF;
          --dash-heading: #302044;
          --dash-text: #766982;
          --dash-border: #E9D5FF;
          --dash-shadow: 0 5px 18px rgba(91, 53, 140, 0.06);
          --dash-shadow-hover: 0 12px 28px rgba(124, 58, 237, 0.13);
          --dash-success: #26966D;
          --dash-footer: #F3E8FF;

          min-height: 100vh;
          display: flex;
          background: var(--dash-bg);
          color: var(--dash-heading);
          font-family: 'DM Sans', sans-serif;
        }

        .dashboard-page * {
          box-sizing: border-box;
        }

        .dashboard-page.dark-mode {
          --dash-bg: #191324;
          --dash-sidebar: #261B36;
          --dash-surface: #241B32;
          --dash-primary: #B99AFF;
          --dash-primary-hover: #D0B9FF;
          --dash-primary-soft: #38294E;
          --dash-heading: #F6F0FF;
          --dash-text: #C2B4D2;
          --dash-border: #443456;
          --dash-shadow: 0 5px 18px rgba(0, 0, 0, 0.15);
          --dash-shadow-hover: 0 12px 28px rgba(0, 0, 0, 0.25);
          --dash-success: #6DD5A7;
          --dash-footer: #261B36;
        }

        .dashboard-sidebar {
          width: 255px;
          min-width: 255px;
          min-height: 100vh;
          padding: 28px 18px;
          display: flex;
          flex-direction: column;
          background: var(--dash-sidebar);
          border-right: 1px solid var(--dash-border);
        }

        .dashboard-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          margin: 0 0 42px 5px;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px;
          font-weight: 800;
          text-decoration: none;
        }

        .dashboard-brand-mark {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: var(--dash-primary);
          color: white;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 23px;
          box-shadow: 0 5px 12px rgba(124, 58, 237, 0.20);
        }

        .dashboard-brand strong {
          color: var(--dash-primary);
        }

        .sidebar-label {
          margin: 0 0 14px 10px;
          color: var(--dash-text);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .sidebar-link {
          width: 100%;
          min-height: 46px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          border: none;
          border-radius: 11px;
          background: transparent;
          color: var(--dash-text);
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
        }

        .sidebar-link:hover {
          background: rgba(124, 58, 237, 0.09);
          color: var(--dash-primary);
          transform: translateX(3px);
        }

        .sidebar-link.active {
          background: var(--dash-primary);
          color: #FFFFFF;
          font-weight: 700;
          box-shadow: 0 5px 14px rgba(124, 58, 237, 0.20);
        }

        .dark-mode .sidebar-link.active {
          color: #21152F;
        }

        .sidebar-bottom {
          margin-top: auto;
          padding-top: 25px;
          border-top: 1px solid var(--dash-border);
        }

        .sidebar-bottom .sidebar-link {
          margin-bottom: 6px;
        }

        .dashboard-main {
          min-width: 0;
          flex: 1;
          padding: 0 38px 35px;
        }

        .dashboard-topbar {
          min-height: 82px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          border-bottom: 1px solid var(--dash-border);
        }

        .topbar-left,
        .topbar-actions {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .topbar-left h2 {
          margin: 0;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 16px;
          font-weight: 700;
        }

        .topbar-actions {
          gap: 12px;
        }

        .icon-button {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border: 1px solid var(--dash-border);
          border-radius: 11px;
          background: var(--dash-surface);
          color: var(--dash-heading);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .icon-button:hover {
          border-color: var(--dash-primary);
          background: var(--dash-primary-soft);
          color: var(--dash-primary);
          transform: translateY(-2px);
        }

        .dashboard-user {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-left: 12px;
          border-left: 1px solid var(--dash-border);
        }

        .user-avatar {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: var(--dash-primary);
          color: #FFFFFF;
          font-weight: 800;
        }

        .user-details strong {
          display: block;
          max-width: 160px;
          overflow: hidden;
          color: var(--dash-heading);
          font-size: 12px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .user-details span {
          display: block;
          margin-top: 3px;
          color: var(--dash-text);
          font-size: 11px;
        }

        .mobile-menu-button {
          display: none;
        }

        .dashboard-content {
          max-width: 1250px;
          margin: 0 auto;
          padding-top: 35px;
        }

        .welcome-section {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          margin-bottom: 27px;
        }

        .welcome-copy > span {
          display: inline-block;
          margin-bottom: 10px;
          color: var(--dash-primary);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.7px;
        }

        .welcome-copy h1 {
          margin: 0 0 9px;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: clamp(27px, 3vw, 36px);
          font-weight: 800;
          letter-spacing: -1px;
        }

        .welcome-copy p {
          margin: 0;
          color: var(--dash-text);
          font-size: 13px;
          line-height: 1.7;
        }

        .assessment-button {
          min-height: 46px;
          padding: 0 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: none;
          border-radius: 11px;
          background: var(--dash-primary);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(124, 58, 237, 0.20);
          transition: all 0.2s ease;
        }

        .assessment-button:hover {
          background: var(--dash-primary-hover);
          transform: translateY(-3px);
          box-shadow: 0 10px 22px rgba(124, 58, 237, 0.25);
        }

        .overview-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 28px;
        }

        .overview-card {
          min-width: 0;
          min-height: 150px;
          padding: 21px;
          border: 1px solid var(--dash-border);
          border-radius: 16px;
          background: var(--dash-surface);
          box-shadow: var(--dash-shadow);
          text-align: left;
          transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
          cursor: pointer;
        }

        .overview-card:hover {
          transform: translateY(-4px);
          border-color: var(--dash-primary);
          box-shadow: var(--dash-shadow-hover);
        }

        .overview-card:focus-visible,
        .dashboard-feature:focus-visible {
          outline: 3px solid var(--dash-primary);
          outline-offset: 3px;
        }

        .overview-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 17px;
        }

        .overview-card-top span {
          color: var(--dash-text);
          font-size: 12px;
          font-weight: 600;
        }

        .overview-icon {
          width: 37px;
          height: 37px;
          display: grid;
          flex-shrink: 0;
          place-items: center;
          border-radius: 11px;
          background: var(--dash-primary-soft);
          color: var(--dash-primary);
          transition: transform 0.25s ease;
        }

        .overview-card:hover .overview-icon,
        .dashboard-feature:hover .feature-icon {
          transform: rotate(-7deg) scale(1.08);
        }

        .overview-card h3 {
          margin: 0;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 25px;
          font-weight: 800;
        }

        .overview-card > p {
          margin: 6px 0 0;
          color: var(--dash-text);
          font-size: 11px;
        }

        .card-mini-progress {
          width: 100%;
          height: 5px;
          margin-top: 13px;
          overflow: hidden;
          border-radius: 20px;
          background: var(--dash-primary-soft);
        }

        .card-mini-progress span {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: var(--dash-primary);
          transition: width 0.4s ease;
        }

        .card-detail-hint {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          margin-top: 9px;
          color: var(--dash-primary);
          font-size: 10px;
          font-weight: 700;
        }

        .dashboard-section {
          margin-bottom: 29px;
        }

        .section-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 16px;
        }

        .section-title-row h2 {
          margin: 0;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 19px;
          font-weight: 800;
        }

        .section-title-row > span {
          color: var(--dash-text);
          font-size: 11px;
        }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px;
        }

        .dashboard-feature {
          min-height: 165px;
          padding: 22px;
          border: 1px solid var(--dash-border);
          border-radius: 16px;
          background: var(--dash-surface);
          box-shadow: var(--dash-shadow);
          text-align: left;
          cursor: pointer;
          transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
        }

        .dashboard-feature:hover {
          transform: translateY(-4px);
          border-color: var(--dash-primary);
          box-shadow: var(--dash-shadow-hover);
        }

        .feature-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 17px;
        }

        .feature-icon {
          width: 41px;
          height: 41px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: var(--dash-primary-soft);
          color: var(--dash-primary);
          transition: transform 0.25s ease;
        }

        .feature-number {
          color: var(--dash-text);
          font-size: 11px;
          font-weight: 700;
        }

        .dashboard-feature h3 {
          margin: 0 0 8px;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px;
          font-weight: 700;
        }

        .dashboard-feature p {
          min-height: 40px;
          margin: 0 0 13px;
          color: var(--dash-text);
          font-size: 11px;
          line-height: 1.7;
        }

        .feature-action {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--dash-primary);
          font-size: 11px;
          font-weight: 800;
        }

        .routine-panel {
          padding: 23px;
          border: 1px solid var(--dash-border);
          border-radius: 16px;
          background: var(--dash-surface);
          box-shadow: var(--dash-shadow);
        }

        .routine-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 19px;
        }

        .routine-heading {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .routine-heading h3 {
          margin: 0;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px;
          font-weight: 800;
        }

        .routine-heading p {
          margin: 4px 0 0;
          color: var(--dash-text);
          font-size: 11px;
        }

        .routine-tabs {
          display: flex;
          gap: 5px;
          padding: 4px;
          border-radius: 10px;
          background: var(--dash-primary-soft);
        }

        .routine-tab {
          padding: 8px 12px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: var(--dash-text);
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .routine-tab.active {
          background: var(--dash-primary);
          color: #FFFFFF;
          box-shadow: 0 3px 9px rgba(124, 58, 237, 0.16);
        }

        .routine-progress-row {
          display: flex;
          align-items: center;
          gap: 17px;
          margin-bottom: 18px;
          padding: 14px;
          border-radius: 12px;
          background: var(--dash-bg);
        }

        .routine-ring {
          width: 61px;
          height: 61px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: conic-gradient(
            var(--dash-primary) 0% var(--routine-progress),
            var(--dash-primary-soft) var(--routine-progress) 100%
          );
          position: relative;
        }

        .routine-ring::before {
          content: "";
          position: absolute;
          inset: 6px;
          border-radius: 50%;
          background: var(--dash-surface);
        }

        .routine-ring strong {
          position: relative;
          z-index: 1;
          color: var(--dash-heading);
          font-size: 12px;
        }

        .routine-progress-copy strong {
          display: block;
          color: var(--dash-heading);
          font-size: 12px;
        }

        .routine-progress-copy span {
          display: block;
          margin-top: 5px;
          color: var(--dash-text);
          font-size: 11px;
        }

        .routine-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .routine-step {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 12px;
          border: 1px solid var(--dash-border);
          border-radius: 11px;
          background: var(--dash-surface);
          text-align: left;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .routine-step:hover {
          border-color: var(--dash-primary);
          background: var(--dash-primary-soft);
        }

        .routine-check {
          width: 21px;
          height: 21px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border: 1.5px solid var(--dash-border);
          border-radius: 7px;
          color: #FFFFFF;
        }

        .routine-step.completed .routine-check {
          border-color: var(--dash-primary);
          background: var(--dash-primary);
        }

        .routine-step strong {
          display: block;
          color: var(--dash-heading);
          font-size: 11px;
        }

        .routine-step small {
          display: block;
          margin-top: 3px;
          color: var(--dash-text);
          font-size: 10px;
        }

        .routine-reset {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-top: 15px;
          padding: 0;
          border: none;
          background: transparent;
          color: var(--dash-primary);
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .tip-banner {
          position: relative;
          padding: 22px;
          display: flex;
          align-items: center;
          gap: 17px;
          border: 1px solid var(--dash-border);
          border-radius: 16px;
          background: var(--dash-primary-soft);
          overflow: hidden;
        }

        .tip-icon {
          width: 47px;
          height: 47px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: var(--dash-surface);
          color: var(--dash-primary);
        }

        .tip-content {
          min-width: 0;
          flex: 1;
        }

        .tip-label {
          display: block;
          margin-bottom: 6px;
          color: var(--dash-primary);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .tip-content h3 {
          margin: 0 0 6px;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px;
        }

        .tip-content p {
          margin: 0;
          color: var(--dash-text);
          font-size: 11px;
          line-height: 1.7;
        }

        .tip-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .tip-action-button {
          min-height: 36px;
          padding: 0 12px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: none;
          border-radius: 9px;
          background: var(--dash-primary);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.2s ease;
        }

        .tip-action-button:hover {
          background: var(--dash-primary-hover);
          transform: translateY(-2px);
        }

        .tip-refresh,
        .tip-dismiss {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border: 1px solid var(--dash-border);
          border-radius: 9px;
          background: var(--dash-surface);
          color: var(--dash-primary);
          cursor: pointer;
        }

        .recent-panel {
          padding: 22px;
          border: 1px solid var(--dash-border);
          border-radius: 16px;
          background: var(--dash-surface);
          box-shadow: var(--dash-shadow);
        }

        .recent-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 15px 0;
          border-bottom: 1px solid var(--dash-border);
        }

        .recent-item:last-child {
          border-bottom: none;
        }

        .recent-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .recent-info h4 {
          margin: 0 0 5px;
          color: var(--dash-heading);
          font-size: 12px;
          text-transform: capitalize;
        }

        .recent-info p,
        .recent-date {
          margin: 0;
          color: var(--dash-text);
          font-size: 11px;
        }

        .recent-date {
          text-align: right;
        }

        .method-label {
          display: inline-block;
          margin-top: 5px;
          padding: 3px 7px;
          border-radius: 20px;
          background: var(--dash-primary-soft);
          color: var(--dash-primary);
          font-size: 9px;
          font-weight: 700;
        }

        .empty-state {
          padding: 28px 15px;
          text-align: center;
        }

        .empty-state-icon {
          width: 48px;
          height: 48px;
          margin: 0 auto 13px;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: var(--dash-primary-soft);
          color: var(--dash-primary);
        }

        .empty-state h3 {
          margin: 0 0 8px;
          color: var(--dash-heading);
          font-size: 14px;
        }

        .empty-state p {
          max-width: 390px;
          margin: 0 auto;
          color: var(--dash-text);
          font-size: 12px;
          line-height: 1.7;
        }

        .dashboard-disclaimer {
          padding: 15px 17px;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          border: 1px solid var(--dash-border);
          border-radius: 12px;
          background: var(--dash-footer);
          color: var(--dash-text);
          font-size: 11px;
          line-height: 1.7;
        }

        .dashboard-disclaimer svg {
          flex-shrink: 0;
          margin-top: 2px;
          color: var(--dash-primary);
        }

        .dashboard-error {
          margin-bottom: 20px;
          padding: 13px 16px;
          border: 1px solid #E5B5C4;
          border-radius: 10px;
          background: #FFF0F4;
          color: #843C55;
          font-size: 12px;
          line-height: 1.6;
        }

        .dashboard-loading {
          padding: 25px;
          color: var(--dash-text);
          font-size: 12px;
          text-align: center;
        }

        .dashboard-overlay {
          display: none;
        }

        .detail-backdrop {
          position: fixed;
          z-index: 40;
          inset: 0;
          background: rgba(25, 15, 40, 0.38);
          display: flex;
          justify-content: flex-end;
        }

        .detail-panel {
          width: min(420px, 100%);
          height: 100%;
          padding: 28px;
          overflow-y: auto;
          background: var(--dash-surface);
          color: var(--dash-heading);
          box-shadow: -10px 0 35px rgba(30, 15, 50, 0.15);
          animation: panel-in 0.25s ease;
        }

        @keyframes panel-in {
          from {
            transform: translateX(30px);
            opacity: 0;
          }

          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .detail-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 28px;
        }

        .detail-panel-header h2 {
          margin: 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 18px;
        }

        .detail-panel h3 {
          margin: 18px 0 8px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 23px;
          text-transform: capitalize;
        }

        .detail-panel p {
          color: var(--dash-text);
          font-size: 12px;
          line-height: 1.8;
        }

        .detail-stat {
          margin-top: 17px;
          padding: 16px;
          border: 1px solid var(--dash-border);
          border-radius: 12px;
          background: var(--dash-bg);
        }

        .detail-stat span {
          display: block;
          color: var(--dash-text);
          font-size: 11px;
        }

        .detail-stat strong {
          display: block;
          margin-top: 6px;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 20px;
        }

        .detail-primary-button {
          width: 100%;
          min-height: 44px;
          margin-top: 22px;
          border: none;
          border-radius: 10px;
          background: var(--dash-primary);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .detail-primary-button:hover {
          background: var(--dash-primary-hover);
        }

        @media (max-width: 1050px) {
          .dashboard-sidebar {
            width: 225px;
            min-width: 225px;
          }

          .dashboard-main {
            padding-right: 25px;
            padding-left: 25px;
          }

          .overview-grid {
            gap: 12px;
          }

          .tip-banner {
            flex-wrap: wrap;
          }

          .tip-actions {
            width: 100%;
            justify-content: flex-end;
          }
        }

        @media (max-width: 760px) {
          .dashboard-sidebar {
            position: fixed;
            z-index: 20;
            top: 0;
            bottom: 0;
            left: 0;
            width: 265px;
            min-width: 265px;
            transform: translateX(-100%);
            transition: transform 0.25s ease;
          }

          .dashboard-sidebar.open {
            transform: translateX(0);
          }

          .dashboard-overlay {
            position: fixed;
            z-index: 19;
            inset: 0;
            display: block;
            background: rgba(20, 12, 25, 0.45);
          }

          .dashboard-main {
            width: 100%;
            padding: 0 20px 30px;
          }

          .mobile-menu-button {
            display: grid;
          }

          .overview-grid {
            grid-template-columns: 1fr;
          }

          .welcome-section {
            align-items: flex-start;
            flex-direction: column;
          }

          .feature-grid {
            grid-template-columns: 1fr;
          }

          .routine-list {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 450px) {
          .dashboard-main {
            padding-right: 14px;
            padding-left: 14px;
          }

          .dashboard-topbar {
            min-height: 70px;
          }

          .topbar-left h2 {
            font-size: 14px;
          }

          .user-details {
            display: none;
          }

          .dashboard-content {
            padding-top: 25px;
          }

          .welcome-copy h1 {
            font-size: 27px;
          }

          .section-title-row h2 {
            font-size: 17px;
          }

          .routine-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .tip-banner {
            align-items: flex-start;
          }

          .tip-actions {
            flex-wrap: wrap;
          }

          .recent-item {
            align-items: flex-start;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .dashboard-page *,
          .dashboard-page *::before,
          .dashboard-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {sidebarOpen && (
        <button
          type="button"
          className="dashboard-overlay"
          aria-label="Close navigation"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
        <a href="/" className="dashboard-brand">
          <span className="dashboard-brand-mark">D</span>
          <span>
            DERMA-SENSE <strong>AI</strong>
          </span>
        </a>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                type="button"
                className={`sidebar-link ${item.active ? "active" : ""}`}
                onClick={() => {
                  closeSidebar();

                  if (item.path) {
                    navigate(item.path);
                  }
                }}
                title={item.label}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-link"
            onClick={() => setDarkMode((current) => !current)}
          >
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
          </button>

          <button
            type="button"
            className="sidebar-link"
            onClick={() => navigate("/profile")}
          >
            <Settings size={17} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            className="sidebar-link"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-button mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>

            <h2>Dashboard Overview</h2>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-button"
              onClick={() => setDarkMode((current) => !current)}
              aria-label="Toggle colour theme"
              title="Toggle colour theme"
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <div className="dashboard-user">
              <div className="user-avatar">
                {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div className="user-details">
                <strong>{user?.full_name || "DERMA-SENSE User"}</strong>
                <span>Personal skincare space</span>
              </div>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {/* WELCOME */}
          <section className="welcome-section">
            <div className="welcome-copy">
              <span>YOUR PERSONAL SKINCARE SPACE</span>

              <h1>Hello, {firstName}!</h1>

              <p>
                Welcome back. Let's continue your skincare journey.
              </p>
            </div>

            <button
              type="button"
              className="assessment-button"
              onClick={() => navigate("/assessment")}
            >
              <Camera size={16} />
              New Skin Assessment
              <ChevronRight size={16} />
            </button>
          </section>

          {error && (
            <div className="dashboard-error" role="alert">
              {error}
            </div>
          )}

          {/* OVERVIEW CARDS */}
          <section className="overview-grid">
            <button
              type="button"
              className="overview-card"
              onClick={() => setSelectedCard("assessments")}
            >
              <div className="overview-card-top">
                <span>Saved Assessments</span>
                <div className="overview-icon">
                  <ClipboardList size={18} />
                </div>
              </div>

              <h3>{loading ? "—" : totalAssessments}</h3>
              <p>Total saved skin assessments</p>

              <div className="card-mini-progress">
                <span
                  style={{
                    width: `${Math.min(totalAssessments * 10, 100)}%`,
                  }}
                />
              </div>

              <span className="card-detail-hint">
                View summary <ArrowUpRight size={12} />
              </span>
            </button>

            <button
              type="button"
              className="overview-card"
              onClick={() => setSelectedCard("skinType")}
            >
              <div className="overview-card-top">
                <span>Latest Skin Type</span>
                <div className="overview-icon">
                  <Droplets size={18} />
                </div>
              </div>

              <h3 style={{ fontSize: "19px", textTransform: "capitalize" }}>
                {loading ? "Loading..." : latestSkinType}
              </h3>

              <p>Based on your latest saved assessment</p>

              <span className="card-detail-hint">
                View details <ArrowUpRight size={12} />
              </span>
            </button>

            <button
              type="button"
              className="overview-card"
              onClick={() => setSelectedCard("latestDate")}
            >
              <div className="overview-card-top">
                <span>Latest Assessment</span>
                <div className="overview-icon">
                  <CalendarDays size={18} />
                </div>
              </div>

              <h3 style={{ fontSize: "17px" }}>
                {loading ? "Loading..." : latestDate}
              </h3>

              <p>Your most recent saved assessment</p>

              <span className="card-detail-hint">
                View details <ArrowUpRight size={12} />
              </span>
            </button>
          </section>

          {/* DAILY SKIN TIP */}
          {!tipDismissed && (
            <section className="dashboard-section">
              <div className="tip-banner">
                <div className="tip-icon">
                  <Lightbulb size={23} />
                </div>

                <div className="tip-content">
                  <span className="tip-label">
                    <Sparkles
                      size={12}
                      style={{ display: "inline", marginRight: 4 }}
                    />
                    YOUR DAILY SKIN TIP
                  </span>

                  <h3>{currentTip.title}</h3>

                  <p>{currentTip.text}</p>

                  <p style={{ marginTop: 5, fontSize: 10 }}>
                    {latestSkinType === "Not assessed"
                      ? "General skincare guidance"
                      : `Based on your latest recorded skin type: ${latestSkinType}`}
                  </p>
                </div>

                <div className="tip-actions">
                  <button
                    type="button"
                    className="tip-action-button"
                    onClick={() => navigate("/assistant")}
                  >
                    <MessageCircle size={14} />
                    Ask AI Assistant
                  </button>

                  <button
                    type="button"
                    className="tip-refresh"
                    onClick={() => {
                      setTipIndex((current) => current + 1);
                    }}
                    aria-label="Refresh skin tip"
                    title="Show another tip"
                  >
                    <RefreshCw size={14} />
                  </button>

                  <button
                    type="button"
                    className="tip-dismiss"
                    onClick={() => setTipDismissed(true)}
                    aria-label="Dismiss daily tip"
                    title="Dismiss tip"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* DAILY ROUTINE */}
          <section className="dashboard-section">
            <div className="section-title-row">
              <h2>Today's Skincare Routine</h2>
              <span>DAILY SELF-CARE</span>
            </div>

            <div className="routine-panel">
              <div className="routine-header">
                <div className="routine-heading">
                  <div className="overview-icon">
                    {routinePeriod === "morning" ? (
                      <Sun size={19} />
                    ) : (
                      <Moon size={19} />
                    )}
                  </div>

                  <div>
                    <h3>
                      {routinePeriod === "morning"
                        ? "Morning routine"
                        : "Evening routine"}
                    </h3>
                    <p>Check off each step as you complete it.</p>
                  </div>
                </div>

                <div className="routine-tabs">
                  <button
                    type="button"
                    className={`routine-tab ${
                      routinePeriod === "morning" ? "active" : ""
                    }`}
                    onClick={() => setRoutinePeriod("morning")}
                  >
                    <Sun
                      size={12}
                      style={{ display: "inline", marginRight: 4 }}
                    />
                    Morning
                  </button>

                  <button
                    type="button"
                    className={`routine-tab ${
                      routinePeriod === "evening" ? "active" : ""
                    }`}
                    onClick={() => setRoutinePeriod("evening")}
                  >
                    <Moon
                      size={12}
                      style={{ display: "inline", marginRight: 4 }}
                    />
                    Evening
                  </button>
                </div>
              </div>

              <div className="routine-progress-row">
                <div
                  className="routine-ring"
                  style={{
                    "--routine-progress": `${routineProgress}%`,
                  }}
                >
                  <strong>{routineProgress}%</strong>
                </div>

                <div className="routine-progress-copy">
                  <strong>
                    {completedSteps === routineSteps.length
                      ? "Routine completed!"
                      : `${completedSteps} of ${routineSteps.length} steps completed`}
                  </strong>

                  <span>
                    {completedSteps === routineSteps.length
                      ? "Great work keeping up with your routine."
                      : "Small consistent steps make a good routine."}
                  </span>
                </div>
              </div>

              <div className="routine-list">
                {routineSteps.map((step) => {
                  const checked = Boolean(periodChecks[step.id]);

                  return (
                    <button
                      type="button"
                      key={step.id}
                      className={`routine-step ${checked ? "completed" : ""}`}
                      onClick={() => toggleRoutineStep(step.id)}
                      aria-pressed={checked}
                    >
                      <span className="routine-check">
                        {checked && <Check size={14} />}
                      </span>

                      <span>
                        <strong>{step.label}</strong>
                        <small>{step.description}</small>
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="routine-reset"
                onClick={resetRoutine}
              >
                <RefreshCw size={12} />
                Reset {routinePeriod} checklist
              </button>
            </div>
          </section>

          {/* FEATURE CARDS */}
          <section className="dashboard-section">
            <div className="section-title-row">
              <h2>Explore Your Skincare Tools</h2>
              <span>YOUR FEATURES</span>
            </div>

            <div className="feature-grid">
              {featureCards.map((feature) => {
                const Icon = feature.icon;

                return (
                  <button
                    type="button"
                    className="dashboard-feature"
                    key={feature.number}
                    onClick={() => navigate(feature.path)}
                  >
                    <div className="feature-top">
                      <div className="feature-icon">
                        <Icon size={20} />
                      </div>

                      <span className="feature-number">
                        {feature.number}
                      </span>
                    </div>

                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>

                    <span className="feature-action">
                      {feature.action}
                      <ChevronRight size={14} />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* RECENT ASSESSMENTS */}
          <section className="dashboard-section">
            <div className="section-title-row">
              <h2>Recent Skin Assessments</h2>
              <span>{totalAssessments} saved</span>
            </div>

            <div className="recent-panel">
              {loading ? (
                <div className="dashboard-loading">
                  Loading your assessment history...
                </div>
              ) : history.length > 0 ? (
                history.slice(0, 4).map((assessment) => (
                  <div
                    className="recent-item"
                    key={assessment.assessment_id}
                  >
                    <div className="recent-info">
                      <div className="overview-icon">
                        <Sparkles size={17} />
                      </div>

                      <div>
                        <h4>{assessment.predicted_skin_type}</h4>

                        <p>Saved skin assessment</p>

                        <span className="method-label">
                          {assessment.assessment_method === "manual"
                            ? "Manual assessment"
                            : "AI assessment"}
                        </span>
                      </div>
                    </div>

                    <p className="recent-date">
                      {assessment.assessment_date
                        ? new Date(
                            assessment.assessment_date
                          ).toLocaleDateString()
                        : "Date unavailable"}
                    </p>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <Camera size={22} />
                  </div>

                  <h3>Your skincare journey starts here</h3>

                  <p>
                    You haven't saved a skin assessment yet.
                    Complete your first assessment to begin tracking
                    your skin history.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* DISCLAIMER */}
          <div className="dashboard-disclaimer">
            <CircleHelp size={16} />
            <span>
              DERMA-SENSE AI provides AI-assisted skincare information
              and skin-type estimates. Results are not medical diagnoses
              or a substitute for professional dermatological advice.
            </span>
          </div>
        </div>
      </section>

      {/* INTERACTIVE SUMMARY PANEL */}
      {selectedCard && (
        <div
          className="detail-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCard(null);
            }
          }}
        >
          <aside
            className="detail-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-panel-title"
          >
            <div className="detail-panel-header">
              <h2 id="detail-panel-title">Your skin overview</h2>

              <button
                type="button"
                className="icon-button"
                onClick={() => setSelectedCard(null)}
                aria-label="Close summary"
              >
                <X size={18} />
              </button>
            </div>

            {selectedCard === "assessments" && (
              <>
                <div className="overview-icon">
                  <ClipboardList size={22} />
                </div>

                <h3>Saved assessments</h3>

                <p>
                  Your saved assessments are stored in your personal skin
                  progress history.
                </p>

                <div className="detail-stat">
                  <span>Total saved assessments</span>
                  <strong>{totalAssessments}</strong>
                </div>

                <div className="detail-stat">
                  <span>Latest assessment date</span>
                  <strong style={{ fontSize: 16 }}>{latestDate}</strong>
                </div>

                <button
                  type="button"
                  className="detail-primary-button"
                  onClick={() => {
                    setSelectedCard(null);
                    navigate("/progress");
                  }}
                >
                  View full skin progress
                </button>
              </>
            )}

            {selectedCard === "skinType" && (
              <>
                <div className="overview-icon">
                  <Droplets size={22} />
                </div>

                <h3>{latestSkinType}</h3>

                <p>
                  This is the skin type recorded in your latest saved
                  assessment. It may come from an AI-assisted estimate
                  or a manual entry.
                </p>

                <div className="detail-stat">
                  <span>Assessment method</span>
                  <strong style={{ fontSize: 16 }}>
                    {latestAssessment?.assessment_method === "manual"
                      ? "Manual"
                      : latestAssessment
                      ? "AI-assisted"
                      : "Not available"}
                  </strong>
                </div>

                <div className="detail-stat">
                  <span>Recorded on</span>
                  <strong style={{ fontSize: 16 }}>{latestDate}</strong>
                </div>

                <button
                  type="button"
                  className="detail-primary-button"
                  onClick={() => {
                    setSelectedCard(null);
                    navigate("/progress");
                  }}
                >
                  View assessment history
                </button>
              </>
            )}

            {selectedCard === "latestDate" && (
              <>
                <div className="overview-icon">
                  <CalendarDays size={22} />
                </div>

                <h3>Latest assessment</h3>

                <p>
                  This is the date of your most recent saved skin
                  assessment.
                </p>

                <div className="detail-stat">
                  <span>Assessment date</span>
                  <strong style={{ fontSize: 16 }}>{latestDate}</strong>
                </div>

                <div className="detail-stat">
                  <span>Recorded skin type</span>
                  <strong style={{ fontSize: 17 }}>{latestSkinType}</strong>
                </div>

                <button
                  type="button"
                  className="detail-primary-button"
                  onClick={() => {
                    setSelectedCard(null);
                    navigate("/progress");
                  }}
                >
                  Explore skin progress
                </button>
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}

export default Dashboard;