import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  TrendingUp,
  CalendarDays,
  Camera,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Droplets,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Settings,
  Sparkles,
  Sun,
  UserRound,
  X,
  ArrowUpRight,
  Heart,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

const routineSteps = {
  morning: [
    { label: "Cleanser", description: "Gently cleanse your face", icon: Droplets },
    { label: "Serum", description: "Apply your preferred serum", icon: Sparkles },
    { label: "Moisturizer", description: "Keep your skin hydrated", icon: Droplets },
    { label: "Sunscreen", description: "Finish with broad-spectrum SPF", icon: Sun },
  ],
  evening: [
    { label: "Cleanser", description: "Remove daily buildup and cleanse", icon: Droplets },
    { label: "Serum", description: "Apply your preferred evening serum", icon: Sparkles },
    { label: "Moisturizer", description: "Keep your skin hydrated overnight", icon: Droplets },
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
  const [routinePeriod, setRoutinePeriod] = useState("morning");
  const [selectedCard, setSelectedCard] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const [summaryData, historyData] = await Promise.all([
          apiRequest("/api/v1/progress/summary", { method: "GET" }, token),
          apiRequest("/api/v1/progress/history", { method: "GET" }, token),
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
  const totalAssessments = summary?.total_assessments ?? history.length;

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

  const navigationItems = [
    { label: "Overview", icon: Home, active: true },
    { label: "Skin Assessment", icon: Camera, path: "/assessment" },
    { label: "My Skin Profile", icon: UserRound, path: "/profile" },
    { label: "Product Recommendations", icon: Sparkles, path: "/products" },
    { label: "My Routine", icon: CalendarDays, path: "/routine" },
    { label: "Skin Progress", icon: TrendingUp, path: "/progress" },
    { label: "AI Assistant", icon: MessageCircle, path: "/chat" },
  ];

  const closeSidebar = () => setSidebarOpen(false);

  const firstName =
    user?.username || user?.full_name?.split(" ")[0] || "there";

  return (
    <main className="dashboard-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

        .dashboard-page {
          --dash-bg: #FAF7FF;
          --dash-sidebar: #F5F0FF;
          --dash-surface: #FFFFFF;
          --dash-primary: #7C3AED;
          --dash-primary-hover: #6D28D9;
          --dash-primary-soft: #F1E9FF;
          --dash-primary-pale: #F8F4FF;
          --dash-heading: #302044;
          --dash-text: #6B6078;
          --dash-border: #E7DDF5;
          --dash-shadow: 0 4px 15px rgba(76, 29, 149, 0.06);
          --dash-shadow-hover: 0 10px 24px rgba(124, 58, 237, 0.13);
          --dash-success: #26966D;
          --dash-footer: #F5F0FF;

          min-height: 100vh;
          display: flex;
          background: var(--dash-bg);
          color: var(--dash-heading);
          font-family: 'DM Sans', sans-serif;
        }

        .dashboard-page * { box-sizing: border-box; }

        .dashboard-sidebar {
          width: 235px;
          min-width: 235px;
          min-height: 100vh;
          padding: 19px 14px;
          display: flex;
          flex-direction: column;
          background: var(--dash-sidebar);
          border-right: 1px solid var(--dash-border);
        }

        .dashboard-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          margin: 0 0 24px 5px;
          color: var(--dash-primary);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px;
          font-weight: 800;
          line-height: 1.15;
          text-decoration: none;
        }

        .dashboard-brand-mark {
          width: 39px;
          height: 39px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: var(--dash-primary);
          color: #FFFFFF;
          font-size: 23px;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(124, 58, 237, 0.2);
        }

        .dashboard-brand-text {
          display: flex;
          flex-direction: column;
          color: var(--dash-primary);
          letter-spacing: 0.3px;
        }

        .sidebar-label {
          margin: 0 0 9px 10px;
          color: var(--dash-text);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.9px;
        }

        .sidebar-nav,
        .sidebar-bottom {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .sidebar-link {
          width: 100%;
          min-height: 39px;
          padding: 0 11px;
          display: flex;
          align-items: center;
          gap: 11px;
          border: none;
          border-radius: 10px;
          background: transparent;
          color: var(--dash-heading);
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .sidebar-link:hover {
          background: #EDE3FF;
          color: var(--dash-primary);
        }

        .sidebar-link.active {
          background: #E7D9FF;
          color: #6425C5;
          font-weight: 800;
          box-shadow: inset 3px 0 0 var(--dash-primary);
        }

        .sidebar-bottom {
          margin-top: auto;
          padding-top: 17px;
          border-top: 1px solid var(--dash-border);
        }

        .sidebar-mood-card {
          margin-top: 15px;
          padding: 13px 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          border: 1px solid #E6D8FF;
          border-radius: 13px;
          background: #EDE3FF;
          color: var(--dash-heading);
          text-align: center;
        }

        .sidebar-mood-card svg { color: var(--dash-primary); }

        .sidebar-mood-card p {
          margin: 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 12px;
          font-weight: 700;
          line-height: 1.35;
        }

        .dashboard-main {
          min-width: 0;
          flex: 1;
          padding: 0 27px 16px;
        }

        .dashboard-topbar {
          min-height: 55px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          border-bottom: 1px solid var(--dash-border);
        }

        .topbar-left,
        .topbar-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .topbar-left h2 {
          margin: 0;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px;
          font-weight: 800;
        }

        .icon-button {
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          border: 1px solid var(--dash-border);
          border-radius: 10px;
          background: var(--dash-surface);
          color: var(--dash-primary);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .icon-button:hover {
          border-color: var(--dash-primary);
          background: var(--dash-primary-soft);
          transform: translateY(-1px);
        }

        .dashboard-user {
          display: flex;
          align-items: center;
          gap: 9px;
          padding-left: 12px;
          border-left: 1px solid var(--dash-border);
        }

        .user-avatar {
          width: 34px;
          height: 34px;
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
          font-size: 11px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .user-details span {
          display: block;
          margin-top: 2px;
          color: var(--dash-text);
          font-size: 10px;
        }

        .mobile-menu-button { display: none; }

        .dashboard-content {
          max-width: 1300px;
          margin: 0 auto;
          padding-top: 13px;
        }

        .welcome-section {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 11px;
        }

        .welcome-copy > span {
          display: inline-block;
          margin-bottom: 5px;
          color: var(--dash-primary);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .welcome-copy h1 {
          margin: 0 0 4px;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: clamp(24px, 2.5vw, 30px);
          font-weight: 800;
          letter-spacing: -0.8px;
        }

        .welcome-copy p {
          margin: 0;
          color: var(--dash-text);
          font-size: 11px;
          line-height: 1.5;
        }

        .assessment-button {
          min-height: 38px;
          padding: 0 13px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: none;
          border-radius: 10px;
          background: var(--dash-primary);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 5px 13px rgba(124, 58, 237, 0.18);
          transition: all 0.2s ease;
        }

        .assessment-button:hover {
          background: var(--dash-primary-hover);
          transform: translateY(-2px);
        }

        .overview-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 11px;
        }

        .overview-card {
          min-width: 0;
          min-height: 103px;
          padding: 11px 13px;
          border: 1px solid #E6D9F8;
          border-radius: 13px;
          background: #F5EFFF;
          box-shadow: var(--dash-shadow);
          text-align: left;
          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
          cursor: pointer;
        }

        .overview-card:nth-child(2) { background: #F1EAFE; }
        .overview-card:nth-child(3) { background: #F7F0FF; }

        .overview-card:hover {
          transform: translateY(-3px);
          border-color: #B99AEF;
          box-shadow: var(--dash-shadow-hover);
        }

        .overview-card:focus-visible {
          outline: 3px solid var(--dash-primary);
          outline-offset: 3px;
        }

        .overview-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 9px;
          margin-bottom: 6px;
        }

        .overview-card-top > span {
          color: #66527E;
          font-size: 10px;
          font-weight: 700;
        }

        .overview-icon {
          width: 32px;
          height: 32px;
          display: grid;
          flex-shrink: 0;
          place-items: center;
          border-radius: 10px;
          background: #E8DAFF;
          color: var(--dash-primary);
        }

        .overview-card h3 {
          margin: 0;
          color: #51258A;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 21px;
          font-weight: 800;
        }

        .overview-card > p {
          margin: 3px 0 0;
          color: #756487;
          font-size: 9px;
        }

        .card-mini-progress {
          width: 100%;
          height: 4px;
          margin-top: 7px;
          overflow: hidden;
          border-radius: 20px;
          background: #E4D5FA;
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
          margin-top: 5px;
          color: #6D28D9;
          font-size: 9px;
          font-weight: 800;
        }

        .dashboard-section { margin-bottom: 11px; }

        .section-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 8px;
        }

        .section-title-row h2 {
          margin: 0;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px;
          font-weight: 800;
        }

        .section-title-row > span {
          color: var(--dash-primary);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.6px;
        }

        .routine-panel {
          padding: 12px 14px;
          border: 1px solid var(--dash-border);
          border-radius: 14px;
          background: var(--dash-surface);
          box-shadow: var(--dash-shadow);
        }

        .routine-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 9px;
        }

        .routine-heading {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .routine-heading h3 {
          margin: 0;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 12px;
          font-weight: 800;
        }

        .routine-heading p {
          margin: 3px 0 0;
          color: var(--dash-text);
          font-size: 9px;
        }

        .routine-tabs {
          display: flex;
          gap: 4px;
          padding: 3px;
          border-radius: 9px;
          background: var(--dash-primary-soft);
        }

        .routine-tab {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 6px 9px;
          border: none;
          border-radius: 7px;
          background: transparent;
          color: var(--dash-text);
          font-family: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .routine-tab.active {
          background: var(--dash-primary);
          color: #FFFFFF;
          box-shadow: 0 2px 7px rgba(124, 58, 237, 0.16);
        }

        .routine-list {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
        }

        .routine-step {
          min-width: 0;
          min-height: 53px;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px;
          border: 1px solid var(--dash-border);
          border-radius: 10px;
          background: #FCFAFF;
        }

        .routine-step-icon {
          width: 29px;
          height: 29px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: var(--dash-primary-soft);
          color: var(--dash-primary);
        }

        .routine-step strong {
          display: block;
          color: var(--dash-heading);
          font-size: 10px;
        }

        .routine-step small {
          display: block;
          margin-top: 2px;
          color: var(--dash-text);
          font-size: 8px;
          line-height: 1.3;
        }

        .neck-reminder {
          margin-top: 9px;
          padding: 8px 11px;
          display: flex;
          align-items: center;
          gap: 9px;
          border: 1px solid #E7D9FA;
          border-radius: 11px;
          background: #F3EAFE;
        }

        .neck-reminder-icon {
          width: 30px;
          height: 30px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: #FFFFFF;
          color: var(--dash-primary);
        }

        .neck-reminder-label {
          display: block;
          margin-bottom: 2px;
          color: var(--dash-primary);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.6px;
        }

        .neck-reminder p {
          margin: 0;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 12px;
          font-style: italic;
          font-weight: 800;
          line-height: 1.4;
        }

        .dashboard-notice {
          margin-bottom: 10px;
          padding: 9px 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          border: 1px solid var(--dash-border);
          border-radius: 9px;
          background: var(--dash-primary-soft);
          color: var(--dash-heading);
          font-size: 11px;
        }

        .dashboard-notice button {
          display: grid;
          place-items: center;
          padding: 3px;
          border: 0;
          background: transparent;
          color: var(--dash-primary);
          cursor: pointer;
        }

        .dashboard-disclaimer {
          padding: 8px 11px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
          border: 1px solid var(--dash-border);
          border-radius: 10px;
          background: var(--dash-footer);
          color: var(--dash-text);
          font-size: 9px;
          line-height: 1.45;
        }

        .dashboard-disclaimer svg {
          flex-shrink: 0;
          margin-top: 1px;
          color: var(--dash-primary);
        }

        .dashboard-error {
          margin-bottom: 12px;
          padding: 10px 13px;
          border: 1px solid #E5B5C4;
          border-radius: 9px;
          background: #FFF0F4;
          color: #843C55;
          font-size: 11px;
          line-height: 1.5;
        }

        .dashboard-overlay { display: none; }

        .detail-backdrop {
          position: fixed;
          z-index: 40;
          inset: 0;
          background: rgba(35, 20, 55, 0.4);
          display: flex;
          justify-content: flex-end;
        }

        .detail-panel {
          width: min(420px, 100%);
          height: 100%;
          padding: 25px;
          overflow-y: auto;
          background: var(--dash-surface);
          color: var(--dash-heading);
          box-shadow: -10px 0 35px rgba(35, 20, 55, 0.15);
          animation: panel-in 0.25s ease;
        }

        @keyframes panel-in {
          from { transform: translateX(30px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        .detail-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }

        .detail-panel-header h2 {
          margin: 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 17px;
        }

        .detail-panel h3 {
          margin: 16px 0 8px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 22px;
          text-transform: capitalize;
        }

        .detail-panel p {
          color: var(--dash-text);
          font-size: 11px;
          line-height: 1.7;
        }

        .detail-stat {
          margin-top: 14px;
          padding: 14px;
          border: 1px solid var(--dash-border);
          border-radius: 11px;
          background: var(--dash-primary-pale);
        }

        .detail-stat span {
          display: block;
          color: var(--dash-text);
          font-size: 10px;
        }

        .detail-stat strong {
          display: block;
          margin-top: 5px;
          color: var(--dash-heading);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 19px;
        }

        .detail-primary-button {
          width: 100%;
          min-height: 42px;
          margin-top: 20px;
          border: none;
          border-radius: 9px;
          background: var(--dash-primary);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .detail-primary-button:hover { background: var(--dash-primary-hover); }

        @media (min-width: 761px) and (max-height: 800px) {
          .dashboard-sidebar { padding-top: 14px; padding-bottom: 12px; }
          .dashboard-brand { margin-bottom: 17px; }
          .sidebar-link { min-height: 35px; }
          .sidebar-mood-card { margin-top: 10px; padding: 9px; }
          .dashboard-topbar { min-height: 49px; }
          .dashboard-content { padding-top: 9px; }
          .welcome-section { margin-bottom: 8px; }
          .welcome-copy h1 { font-size: 25px; }
          .overview-card { min-height: 94px; padding: 9px 11px; }
          .dashboard-section { margin-bottom: 8px; }
          .routine-panel { padding: 9px 12px; }
          .routine-step { min-height: 47px; }
          .neck-reminder { margin-top: 7px; padding: 6px 9px; }
          .dashboard-disclaimer { padding: 6px 9px; }
        }

        @media (max-width: 1050px) and (min-width: 761px) {
          .dashboard-sidebar { width: 215px; min-width: 215px; }
          .dashboard-main { padding-right: 19px; padding-left: 19px; }
          .routine-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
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

          .dashboard-sidebar.open { transform: translateX(0); }

          .dashboard-overlay {
            position: fixed;
            z-index: 19;
            inset: 0;
            display: block;
            background: rgba(35, 20, 55, 0.45);
          }

          .dashboard-main { width: 100%; padding: 0 18px 25px; }
          .mobile-menu-button { display: grid; }
          .overview-grid { grid-template-columns: 1fr; }
          .welcome-section { align-items: flex-start; flex-direction: column; }
          .routine-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }

        @media (max-width: 450px) {
          .dashboard-main { padding-right: 13px; padding-left: 13px; }
          .dashboard-topbar { min-height: 62px; }
          .topbar-left h2 { font-size: 13px; }
          .user-details { display: none; }
          .dashboard-content { padding-top: 15px; }
          .welcome-copy h1 { font-size: 25px; }
          .section-title-row h2 { font-size: 14px; }
          .routine-header { align-items: flex-start; flex-direction: column; }
          .routine-list { grid-template-columns: 1fr; }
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

      <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
        <a href="/" className="dashboard-brand">
          <span className="dashboard-brand-mark">D</span>
          <span className="dashboard-brand-text">
            <span>DERMA-SENSE</span>
            <span>AI</span>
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
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-link"
            onClick={() => {
              closeSidebar();
              navigate("/settings");
            }}
          >
            <Settings size={16} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            className="sidebar-link"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>

          <div className="sidebar-mood-card">
            <Sparkles size={17} />
            <p>
              Healthy skin.
              <br />
              Confident you.
            </p>
            <Heart size={14} />
          </div>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-button mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>

            <h2>Dashboard Overview</h2>
          </div>

          <div className="topbar-actions">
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
          <section className="welcome-section">
            <div className="welcome-copy">
              <span>YOUR PERSONAL SKINCARE SPACE</span>
              <h1>Hello, {firstName}!</h1>
              <p>Welcome back. Let's continue your skincare journey.</p>
            </div>

            <button
              type="button"
              className="assessment-button"
              onClick={() => navigate("/assessment")}
            >
              <Camera size={15} />
              New Skin Assessment
              <ChevronRight size={15} />
            </button>
          </section>

          {error && (
            <div className="dashboard-error" role="alert">
              {error}
            </div>
          )}

          {notice && (
            <div className="dashboard-notice" role="status">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss message"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <section className="overview-grid">
            <button
              type="button"
              className="overview-card"
              onClick={() => setSelectedCard("assessments")}
            >
              <div className="overview-card-top">
                <span>Saved Assessments</span>
                <div className="overview-icon">
                  <ClipboardList size={17} />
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
                View summary <ArrowUpRight size={11} />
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
                  <Droplets size={17} />
                </div>
              </div>

              <h3 style={{ fontSize: "18px", textTransform: "capitalize" }}>
                {loading ? "Loading..." : latestSkinType}
              </h3>

              <p>Based on your latest saved assessment</p>

              <span className="card-detail-hint">
                View details <ArrowUpRight size={11} />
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
                  <CalendarDays size={17} />
                </div>
              </div>

              <h3 style={{ fontSize: "16px" }}>
                {loading ? "Loading..." : latestDate}
              </h3>

              <p>Your most recent saved assessment</p>

              <span className="card-detail-hint">
                View details <ArrowUpRight size={11} />
              </span>
            </button>
          </section>

          <section className="dashboard-section">
            <div className="section-title-row">
              <h2>Basic Routine Steps</h2>
              <span>DAILY REMINDER</span>
            </div>

            <div className="routine-panel">
              <div className="routine-header">
                <div className="routine-heading">
                  <div className="overview-icon">
                    {routinePeriod === "morning" ? (
                      <Sun size={17} />
                    ) : (
                      <Moon size={17} />
                    )}
                  </div>

                  <div>
                    <h3>
                      {routinePeriod === "morning"
                        ? "Morning routine"
                        : "Evening routine"}
                    </h3>
                    <p>A simple guide to your everyday skincare steps.</p>
                  </div>
                </div>

                <div
                  className="routine-tabs"
                  role="group"
                  aria-label="Choose routine period"
                >
                  <button
                    type="button"
                    className={`routine-tab ${
                      routinePeriod === "morning" ? "active" : ""
                    }`}
                    onClick={() => setRoutinePeriod("morning")}
                    aria-pressed={routinePeriod === "morning"}
                  >
                    <Sun size={11} />
                    Morning
                  </button>

                  <button
                    type="button"
                    className={`routine-tab ${
                      routinePeriod === "evening" ? "active" : ""
                    }`}
                    onClick={() => setRoutinePeriod("evening")}
                    aria-pressed={routinePeriod === "evening"}
                  >
                    <Moon size={11} />
                    Evening
                  </button>
                </div>
              </div>

              <div className="routine-list">
                {routineSteps[routinePeriod].map((step) => {
                  const Icon = step.icon;

                  return (
                    <div className="routine-step" key={step.label}>
                      <span className="routine-step-icon">
                        <Icon size={14} />
                      </span>

                      <span>
                        <strong>{step.label}</strong>
                        <small>{step.description}</small>
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="neck-reminder">
                <span className="neck-reminder-icon">
                  <Heart size={17} />
                </span>

                <div>
                  <span className="neck-reminder-label">
                    A little skincare reminder
                  </span>
                  <p>What you do to thy face, do to thy neck.</p>
                </div>
              </div>
            </div>
          </section>

          <div className="dashboard-disclaimer">
            <CircleHelp size={14} />
            <span>
              DERMA-SENSE AI provides AI-assisted skincare information
              and skin-type estimates. Results are not medical diagnoses
              or a substitute for professional dermatological advice.
            </span>
          </div>
        </div>
      </section>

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
                <X size={17} />
              </button>
            </div>

            {selectedCard === "assessments" && (
              <>
                <div className="overview-icon">
                  <ClipboardList size={21} />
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
                  <strong style={{ fontSize: 15 }}>{latestDate}</strong>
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
                  <Droplets size={21} />
                </div>

                <h3>{latestSkinType}</h3>

                <p>
                  This is the skin type recorded in your latest saved
                  assessment. It may come from an AI-assisted estimate
                  or a manual entry.
                </p>

                <div className="detail-stat">
                  <span>Assessment method</span>
                  <strong style={{ fontSize: 15 }}>
                    {latestAssessment?.assessment_method === "manual"
                      ? "Manual"
                      : latestAssessment
                      ? "AI-assisted"
                      : "Not available"}
                  </strong>
                </div>

                <div className="detail-stat">
                  <span>Recorded on</span>
                  <strong style={{ fontSize: 15 }}>{latestDate}</strong>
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
                  <CalendarDays size={21} />
                </div>

                <h3>Latest assessment</h3>

                <p>
                  This is the date of your most recent saved skin
                  assessment.
                </p>

                <div className="detail-stat">
                  <span>Assessment date</span>
                  <strong style={{ fontSize: 15 }}>{latestDate}</strong>
                </div>

                <div className="detail-stat">
                  <span>Recorded skin type</span>
                  <strong style={{ fontSize: 16 }}>{latestSkinType}</strong>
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